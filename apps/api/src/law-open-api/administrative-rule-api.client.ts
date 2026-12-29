import {LAW_FETCH_OPTIONS} from '@/common/constants/law-fetch-options'
import {
  LawConfigError,
  LawConnectionError,
  LawResponseError,
} from '@/common/errors/law.error'
import {fetchJson} from '@/common/http/fetch-json'
import type {AdministrativeRuleVersionScope} from '@/law-open-api/constants/administrative-rule-search'
import {
  ADMINISTRATIVE_RULE_SEARCH_MAX_PAGE_SIZE,
  type AdministrativeRuleBody,
  type AdministrativeRuleDetailParams,
  type AdministrativeRuleSearchItem,
  type AdministrativeRuleSearchPage,
  type AdministrativeRuleSearchParams,
  administrativeRuleDetailUrl,
  administrativeRuleSearchUrl,
  toAdministrativeRuleBody,
  toAdministrativeRuleDetail,
  toAdministrativeRuleSearchPage,
} from '@/law-open-api/utils/administrative-rule'
import {
  type DocumentContent,
  toDocumentContent,
  withoutAuthKey,
} from '@/law-open-api/utils/document-content'
import type {LawDetail} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'

/** 행정규칙(국토교통부 고시 등) 목록과 본문 */
@Injectable()
export class AdministrativeRuleApiClient {
  constructor(private readonly config: ConfigService) {}

  async search(
    params: AdministrativeRuleSearchParams,
  ): Promise<AdministrativeRuleSearchPage> {
    return toAdministrativeRuleSearchPage(
      await fetchJson(
        administrativeRuleSearchUrl(params, this.authKey()),
        LawConnectionError,
        LAW_FETCH_OPTIONS,
      ),
    )
  }

  // 이름에 검색어가 든 행정규칙의 모든 페이지를 받는다.
  // 빠진 버전이 있는 목록으로는 현행을 판단할 수 없어, 전체 건수만큼 받지 못하면 실패한다
  async searchAll(
    keyword: string,
    versionScope: AdministrativeRuleVersionScope,
  ): Promise<AdministrativeRuleSearchItem[]> {
    const items: AdministrativeRuleSearchItem[] = []
    for (let page = 1; ; page++) {
      const result = await this.search({
        keyword,
        versionScope,
        currentPage: page,
        pageSize: ADMINISTRATIVE_RULE_SEARCH_MAX_PAGE_SIZE,
      })
      items.push(...result.items)
      const isEmptyPage = result.items.length === 0
      const isLastPage =
        page * ADMINISTRATIVE_RULE_SEARCH_MAX_PAGE_SIZE >= result.totalCount
      if (isEmptyPage || isLastPage) {
        LawResponseError.assert(items.length >= result.totalCount, undefined, {
          reason: '목록이 끝까지 오지 않음',
        })
        return items
      }
    }
  }

  // 법제처 응답 그대로의 본문. 인증키만 뺀다
  async getDetail(params: AdministrativeRuleDetailParams): Promise<LawDetail> {
    const detail = await this.fetchDetail(params)
    return withoutAuthKey(detail, this.authKey()) as LawDetail
  }

  // 조문으로 나눠 저장할 때 쓰는 본문. 원본 응답을 함께 준다
  async getContent(
    serialNo: string,
  ): Promise<DocumentContent<AdministrativeRuleBody>> {
    const detail = await this.fetchDetail({
      administrativeRuleSerialNo: serialNo,
    })
    return toDocumentContent(
      detail,
      toAdministrativeRuleBody(detail),
      this.authKey(),
    )
  }

  // 행정규칙ID만으로 받는 현행 버전의 본문. 이름이 바뀐 행정규칙을 찾을 때 쓴다
  async getLatest(
    administrativeRuleId: string,
  ): Promise<AdministrativeRuleBody> {
    return toAdministrativeRuleBody(
      await this.fetchDetail({administrativeRuleId}),
    )
  }

  private async fetchDetail(
    params: AdministrativeRuleDetailParams,
  ): Promise<object> {
    return toAdministrativeRuleDetail(
      await fetchJson(
        administrativeRuleDetailUrl(params, this.authKey()),
        LawConnectionError,
        {...LAW_FETCH_OPTIONS, timeoutMs: 10_000},
      ),
    )
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }
}
