import type {LegalDocument, OrdinanceSyncResult} from '@archi/types'
import {LawConfigError, LawConnectionError} from '@/common/errors/law.error'
import {LAW_FETCH_OPTIONS} from '@/common/constants/law-fetch-options'
import {fetchJson} from '@/common/http/fetch-json'
import type {OrdinanceVersionScope} from '@/ordinance/dto/ordinance-search-request.dto'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {
  markLatestPromulgated,
  ORDINANCE_SEARCH_MAX_PAGE_SIZE,
  type OrdinanceDetailParams,
  type OrdinanceSearchItem,
  type OrdinanceSearchPage,
  type OrdinanceSearchParams,
  type OrdinanceSyncTarget,
  type OrdinanceVersion,
  toOrdinanceDetail,
  toOrdinanceDetailUrl,
  toOrdinanceEntity,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
} from '@/ordinance/utils/ordinance'
import {
  toOrdinanceBody,
  toOrdinanceDocument,
} from '@/ordinance/utils/ordinance-document'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {InjectRepository} from '@nestjs/typeorm'
import {uniqBy} from 'lodash'
import {In, Not, Repository} from 'typeorm'

type EffectiveRange = Pick<
  OrdinanceSearchParams,
  'effectiveFrom' | 'effectiveTo'
>

@Injectable()
export class OrdinanceService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Ordinance)
    private readonly ordinances: Repository<Ordinance>,
  ) {}

  async search(params: OrdinanceSearchParams): Promise<OrdinanceSearchPage> {
    return toOrdinanceSearchPage(
      await fetchJson(
        toOrdinanceSearchUrl(params, this.authKey()),
        LawConnectionError,
        LAW_FETCH_OPTIONS,
      ),
    )
  }

  async getDetail(params: OrdinanceDetailParams) {
    return toOrdinanceDetail(
      await fetchJson(
        toOrdinanceDetailUrl(params, this.authKey()),
        LawConnectionError,
        LAW_FETCH_OPTIONS,
      ),
    )
  }

  // 화면에 보여 줄 수 있게 정리한 자치법규 본문. 줄바꿈이 남아 있는 XML로 받는다
  async getDocument(ordinanceSerialNo: string): Promise<LegalDocument> {
    return toOrdinanceDocument(
      await fetchJson(
        toOrdinanceDetailUrl({ordinanceSerialNo}, this.authKey(), 'XML'),
        LawConnectionError,
      ),
    )
  }

  // 조문을 나눠 저장할 때 쓰는 자치법규 본문. 버전마다 한 번만 받으므로 오래 기다리고 다시 시도한다
  getBody(ordinanceSerialNo: string) {
    return this.fetchBody({ordinanceSerialNo})
  }

  // 자치법규ID만으로 받는 최신 버전의 본문. 이름이 바뀐 조례를 찾을 때 쓴다
  getLatestBody(ordinanceId: string) {
    return this.fetchBody({ordinanceId})
  }

  private async fetchBody(params: OrdinanceDetailParams) {
    return toOrdinanceBody(
      await fetchJson(
        toOrdinanceDetailUrl(params, this.authKey(), 'XML'),
        LawConnectionError,
        {...LAW_FETCH_OPTIONS, timeoutMs: 10_000},
      ),
    )
  }

  // 자치법규명으로 찾은 것 가운데 자치법규ID가 같은 버전들. 이름이 같은 다른 지자체의 조례(고성군 등)를 섞지 않는다.
  // '전체버전'에는 최신공포본도 들어 있다. range를 주면 시행일자(YYYYMMDD)가 그 안인 버전만 받는다
  async findVersions(
    name: string,
    ordinanceId: string,
    versionScope: OrdinanceVersionScope,
    range: EffectiveRange = {},
  ): Promise<OrdinanceVersion[]> {
    const items = await this.searchAll({keyword: name, ...range}, versionScope)
    return uniqBy(
      items
        .filter((item) => item.자치법규ID === ordinanceId)
        .map(toOrdinanceEntity),
      'ordinanceSerialNo',
    )
  }

  // 버전들을 저장하고 isLatestPromulgated를 맞춘다. latest는 '최신공포본' 조회 결과, others는 함께 저장할 그 밖의 버전이다.
  // 이전 최신본을 내리는 것과 새 최신본을 넣는 것을 한 트랜잭션으로 한다. latest가 비면 무엇이 최신인지 몰라 아무것도 바꾸지 않는다
  async saveVersions(
    latest: readonly OrdinanceVersion[],
    others: readonly OrdinanceVersion[] = [],
  ): Promise<void> {
    if (latest.length === 0) return
    const versions = markLatestPromulgated(latest, others)
    const newest = versions.filter(
      ({isLatestPromulgated}) => isLatestPromulgated,
    )
    await this.ordinances.manager.transaction(async (manager) => {
      const ordinances = manager.getRepository(Ordinance)
      // 조례마다 true는 하나뿐이라(ordinances_latest_promulgated_uq) 이전 최신본을 먼저 내린다
      await ordinances.update(
        {
          ordinanceId: In(newest.map(({ordinanceId}) => ordinanceId)),
          ordinanceSerialNo: Not(
            In(newest.map(({ordinanceSerialNo}) => ordinanceSerialNo)),
          ),
          isLatestPromulgated: true,
        },
        {isLatestPromulgated: false},
      )
      // 같은 자치법규일련번호가 이미 있으면 갱신하고, 새 버전은 새 행으로 넣는다
      await ordinances.upsert(versions, ['ordinanceSerialNo'])
    })
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }

  // 조회 대상의 최신공포본을 법제처에서 받아 ordinances에 저장한다. 크론이 이 메서드를 호출한다
  async syncOrdinances(
    targets: readonly OrdinanceSyncTarget[],
  ): Promise<OrdinanceSyncResult[]> {
    const results: OrdinanceSyncResult[] = []
    // 법제처 서버에 부담을 주지 않도록 한 대상씩 차례로 조회한다
    for (const target of targets) {
      // 페이지가 겹쳐 온 중복을 뺀다
      const entities = uniqBy(
        (await this.searchAll(target, '최신공포본')).map(toOrdinanceEntity),
        'ordinanceSerialNo',
      )
      await this.saveVersions(entities)
      results.push({...target, savedCount: entities.length})
    }
    return results
  }

  // 대상의 모든 페이지를 받는다
  private async searchAll(
    target: OrdinanceSyncTarget & EffectiveRange,
    versionScope: OrdinanceVersionScope,
  ): Promise<OrdinanceSearchItem[]> {
    const items: OrdinanceSearchItem[] = []
    for (let page = 1; ; page++) {
      const result = await this.search({
        searchScope: 'LAW_NAME',
        versionScope,
        sort: 'lasc',
        ...target,
        currentPage: page,
        pageSize: ORDINANCE_SEARCH_MAX_PAGE_SIZE,
      })
      items.push(...result.items)
      if (
        result.items.length === 0 ||
        page * ORDINANCE_SEARCH_MAX_PAGE_SIZE >= result.totalCount
      ) {
        return items
      }
    }
  }
}
