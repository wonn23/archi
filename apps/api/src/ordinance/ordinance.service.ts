import type {OrdinanceSyncResult} from '@archi/types'
import {LawConfigError, LawConnectionError} from '@/common/errors/law.error'
import {fetchJson} from '@/common/http/fetch-json'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {
  ORDINANCE_SEARCH_MAX_PAGE_SIZE,
  type OrdinanceDetailParams,
  type OrdinanceSearchItem,
  type OrdinanceSearchPage,
  type OrdinanceSearchParams,
  type OrdinanceSyncTarget,
  toOrdinanceDetail,
  toOrdinanceDetailUrl,
  toOrdinanceEntity,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
} from '@/ordinance/utils/ordinance'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {InjectRepository} from '@nestjs/typeorm'
import {Repository} from 'typeorm'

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
      ),
    )
  }

  async getDetail(params: OrdinanceDetailParams) {
    return toOrdinanceDetail(
      await fetchJson(
        toOrdinanceDetailUrl(params, this.authKey()),
        LawConnectionError,
      ),
    )
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }

  // 조회 대상의 현행 자치법규를 법제처에서 받아 ordinances에 저장한다. 크론이 이 메서드를 호출한다
  async syncOrdinances(
    targets: readonly OrdinanceSyncTarget[],
  ): Promise<OrdinanceSyncResult[]> {
    const results: OrdinanceSyncResult[] = []
    // 법제처 서버에 부담을 주지 않도록 한 대상씩 차례로 조회한다
    for (const target of targets) {
      const entities = (await this.searchAll(target)).map((item) =>
        toOrdinanceEntity(item, 'CURRENT'),
      )
      if (entities.length > 0) {
        // 같은 자치법규일련번호가 이미 있으면 갱신하고, 새 버전은 새 행으로 넣는다
        await this.ordinances.upsert(entities, ['ordinanceSerialNo'])
      }
      results.push({...target, savedCount: entities.length})
    }
    return results
  }

  // 대상의 모든 페이지를 받는다
  private async searchAll(
    target: OrdinanceSyncTarget,
  ): Promise<OrdinanceSearchItem[]> {
    const items: OrdinanceSearchItem[] = []
    for (let page = 1; ; page++) {
      const result = await this.search({
        searchScope: 'LAW_NAME',
        status: 'CURRENT',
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
