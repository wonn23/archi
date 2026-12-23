import type {LawStatus} from '@/law/dto/law-search-request.dto'
import type {LawDetail, LawSyncResult, LegalDocument} from '@archi/types'
import {isAbolished} from '@/common/constants/revision-types'
import {LawConfigError, LawConnectionError} from '@/common/errors/law.error'
import {LAW_FETCH_OPTIONS} from '@/common/constants/law-fetch-options'
import {fetchJson} from '@/common/http/fetch-json'
import {Law} from '@/law/entities/laws.entity'
import {
  LAW_SEARCH_MAX_PAGE_SIZE,
  type LawSearchItem,
  type LawSearchPage,
  type LawSearchParams,
  type LawDetailParams,
  lawDetailUrl,
  lawSearchUrl,
  toLawDetail,
  toLawEntity,
  toLawSearchPage,
} from '@/law/utils/law'
import {toLawDocument} from '@/law/utils/law-document'
import {LAW_SYNC_TARGETS} from '@/law/utils/law-sync-targets'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {InjectRepository} from '@nestjs/typeorm'
import {maxBy, uniq, uniqBy} from 'lodash'
import {In, Not, Repository} from 'typeorm'

@Injectable()
export class LawService {
  constructor(
    private readonly config: ConfigService,
    @InjectRepository(Law)
    private readonly laws: Repository<Law>,
  ) {}

  async search(params: LawSearchParams): Promise<LawSearchPage> {
    return toLawSearchPage(
      await fetchJson(
        lawSearchUrl(params, this.authKey()),
        LawConnectionError,
        LAW_FETCH_OPTIONS,
      ),
    )
  }

  // 법령일련번호·시행일자, 또는 법령ID로 해당 버전의 본문을 조회한다. 조 번호가 있으면 그 조만 받는다
  async getDetail(params: LawDetailParams): Promise<LawDetail> {
    return toLawDetail(
      await fetchJson(
        lawDetailUrl(params, this.authKey()),
        LawConnectionError,
        LAW_FETCH_OPTIONS,
      ),
    )
  }

  // 화면에 보여 줄 수 있게 정리한 법령 본문
  async getDocument(
    lawSerialNo: string,
    effectiveDate: string,
  ): Promise<LegalDocument> {
    const detail = await this.getDetail({lawSerialNo, effectiveDate})
    return toLawDocument(detail, lawSerialNo)
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }

  // 조회 대상 법령을 시행예정·현행(nw=2,3)으로 조회해 laws에 저장한다. 크론이 이 메서드를 호출한다
  async syncLaws(
    lawNames: readonly string[] = LAW_SYNC_TARGETS,
  ): Promise<LawSyncResult[]> {
    const results: LawSyncResult[] = []
    // 법제처 서버에 부담을 주지 않도록 한 법령씩 차례로 조회한다
    for (const lawName of lawNames) {
      // PostgreSQL은 한 번의 upsert에 같은 키가 두 번 들어 있으면 실패하므로, 페이지가 겹쳐 온 중복을 뺀다
      const {items, isComplete} = await this.searchAll(lawName)
      const entities = uniqBy(
        items.filter((item) => item.법령명한글 === lawName).map(toLawEntity),
        ({lawSerialNo, effectiveDate}) => `${lawSerialNo}|${effectiveDate}`,
      )
      if (entities.length > 0) {
        // 같은 법령일련번호·시행일자가 이미 있으면 갱신하고, 새 버전은 새 행으로 넣는다
        await this.laws.upsert(entities, ['lawSerialNo', 'effectiveDate'])
        // 목록을 다 받지 못했으면 빠진 버전이 연혁인지 알 수 없으므로 그대로 둔다
        if (isComplete) await this.markOldVersions(lawName, entities)
      }
      results.push({lawName, savedCount: entities.length})
    }
    return results
  }

  // 시행예정·현행에서 빠진 법령이 폐지됐는지 연혁에서 확인해, 폐지 버전이면 저장하고 앞 버전을 연혁으로 바꾼다.
  // 연혁의 마지막 버전이 폐지가 아니면 다른 이유로 빠진 것이라 저장하지 않고 false를 돌려준다
  async syncAbolition(lawName: string): Promise<boolean> {
    const {items} = await this.searchAll(lawName, ['연혁'])
    const latest = maxBy(
      items.filter((item) => item.법령명한글 === lawName).map(toLawEntity),
      ({promulgationDate, effectiveDate}) =>
        `${promulgationDate}|${effectiveDate}`,
    )
    if (!latest || !isAbolished(latest.revisionType)) return false
    await this.laws.upsert([latest], ['lawSerialNo', 'effectiveDate'])
    await this.markOldVersions(lawName, [latest])
    return true
  }

  // 이번 목록(시행예정·현행)에 없는 같은 법령의 버전을 연혁으로 바꾼다. 목록에는 연혁이 나오지 않아 upsert로는 바뀌지 않는다
  private async markOldVersions(
    lawName: string,
    current: Pick<Law, 'lawId' | 'lawSerialNo' | 'effectiveDate'>[],
  ): Promise<void> {
    const versionKey = ({
      lawSerialNo,
      effectiveDate,
    }: Pick<Law, 'lawSerialNo' | 'effectiveDate'>) =>
      `${lawSerialNo}|${effectiveDate}`
    const currentKeys = new Set(current.map(versionKey))
    const saved = await this.laws.find({
      where: {
        lawId: In(uniq(current.map(({lawId}) => lawId))),
        name: lawName,
        status: Not('연혁'),
      },
    })
    const oldIds = saved
      .filter((law) => !currentKeys.has(versionKey(law)))
      .map(({id}) => id)
    if (oldIds.length > 0) {
      await this.laws.update({id: In(oldIds)}, {status: '연혁'})
    }
  }

  // 검색어로 나온 모든 페이지를 받는다. 검색어를 포함하는 다른 법령도 함께 나온다.
  // 전체 건수만큼 받지 못하고 끝났으면 isComplete가 false다
  private async searchAll(
    keyword: string,
    statuses?: LawStatus[],
  ): Promise<{items: LawSearchItem[]; isComplete: boolean}> {
    const items: LawSearchItem[] = []
    for (let page = 1; ; page++) {
      const result = await this.search({
        keyword,
        statuses,
        currentPage: page,
        pageSize: LAW_SEARCH_MAX_PAGE_SIZE,
      })
      items.push(...result.items)
      if (
        result.items.length === 0 ||
        page * LAW_SEARCH_MAX_PAGE_SIZE >= result.totalCount
      ) {
        return {items, isComplete: items.length >= result.totalCount}
      }
    }
  }
}
