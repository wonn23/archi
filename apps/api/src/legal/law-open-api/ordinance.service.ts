import type {LegalDocumentContent} from '@archi/types'
import {
  LawConfigError,
  LawConnectionError,
  LawResponseError,
} from '@/common/errors/law.error'
import {LAW_FETCH_OPTIONS} from '@/common/constants/law-fetch-options'
import {fetchJson} from '@/common/http/fetch-json'
import type {OrdinanceVersionScope} from '@/legal/law-open-api/dto/ordinance-search-request.dto'
import {
  ORDINANCE_SEARCH_MAX_PAGE_SIZE,
  type OrdinanceDetailParams,
  type OrdinanceSearchItem,
  type OrdinanceSearchPage,
  type OrdinanceSearchParams,
  type OrdinanceSyncTarget,
  type OrdinanceVersion,
  toOrdinanceDetail,
  toOrdinanceDetailUrl,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
  toOrdinanceVersion,
} from '@/legal/law-open-api/utils/ordinance'
import {toDocumentContent} from '@/legal/law-open-api/utils/document-content'
import {
  parseOrdinance,
  toOrdinanceBody,
  toOrdinanceDocument,
} from '@/legal/law-open-api/utils/ordinance-document'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {uniqBy} from 'lodash'

type EffectiveRange = Pick<
  OrdinanceSearchParams,
  'effectiveFrom' | 'effectiveTo'
>

@Injectable()
export class OrdinanceService {
  constructor(private readonly config: ConfigService) {}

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
  async getDocument(ordinanceSerialNo: string): Promise<LegalDocumentContent> {
    return toOrdinanceDocument(
      await fetchJson(
        toOrdinanceDetailUrl({ordinanceSerialNo}, this.authKey(), 'XML'),
        LawConnectionError,
      ),
    )
  }

  // 조문을 나눠 저장할 때 쓰는 자치법규 본문. 버전마다 한 번만 받으므로 오래 기다리고 다시 시도한다.
  // 원본 응답을 함께 준다
  async getContent(ordinanceSerialNo: string) {
    const parsed = await this.fetchBody({ordinanceSerialNo})
    return toDocumentContent(parsed, toOrdinanceBody(parsed), this.authKey())
  }

  // 자치법규ID만으로 받는 최신 버전의 본문. 이름이 바뀐 조례를 찾을 때 쓴다
  async getLatestBody(ordinanceId: string) {
    return toOrdinanceBody(await this.fetchBody({ordinanceId}))
  }

  private async fetchBody(params: OrdinanceDetailParams) {
    return parseOrdinance(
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
        .map(toOrdinanceVersion),
      'serialNo',
    )
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }

  // 대상의 모든 페이지를 받는다. 전체 건수만큼 받지 못했으면 일부만 돌려주지 않고 실패한다.
  // 빠진 버전이 있는 목록으로는 최신본도 폐지도 판단할 수 없다
  async searchAll(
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
        LawResponseError.assert(items.length >= result.totalCount, undefined, {
          reason: '목록이 끝까지 오지 않음',
        })
        return items
      }
    }
  }
}
