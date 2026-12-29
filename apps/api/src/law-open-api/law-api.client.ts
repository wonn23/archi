import type {LawStatus} from '@/common/constants/law-statuses'
import type {LawDetail, LegalDocumentContent} from '@archi/types'
import {
  LawConfigError,
  LawConnectionError,
  LawResponseError,
} from '@/common/errors/law.error'
import {LAW_FETCH_OPTIONS} from '@/common/constants/law-fetch-options'
import {fetchJson} from '@/common/http/fetch-json'
import {
  LAW_SEARCH_MAX_PAGE_SIZE,
  type LawSearchItem,
  type LawSearchPage,
  type LawSearchParams,
  type LawDetailParams,
  lawDetailUrl,
  lawSearchUrl,
  toLawDetail,
  toLawSearchPage,
} from '@/law-open-api/utils/law'
import {
  type DocumentContent,
  toDocumentContent,
} from '@/law-open-api/utils/document-content'
import {toLawBody, toLawDocument} from '@/law-open-api/utils/law-document'
import {
  type DelegatedLawParams,
  type DelegatingArticle,
  type LinkedLawParams,
  ORDINANCE_LINK_MAX_PAGE_SIZE,
  type OrdinanceLink,
  type OrdinanceLinkParams,
  delegatedLawUrl,
  linkedLawUrl,
  ordinanceLinkUrl,
  toDelegatingArticles,
  toOrdinanceLinkPage,
  toRawResponse,
} from '@/law-open-api/utils/law-linkage'
import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {chunk, range} from 'lodash'

// 위임법령은 법령 전체가 한 번에 와서(건축법 약 2.4MB) 5초 안팎이 걸린다
const RAW_FETCH_OPTIONS = {timeoutMs: 20_000, retries: 1}

// 연계 목록은 법 하나에 60쪽 안팎이라 몇 쪽씩 함께 받는다
const LINK_PAGE_CONCURRENCY = 4

@Injectable()
export class LawApiClient {
  constructor(private readonly config: ConfigService) {}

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
  ): Promise<LegalDocumentContent> {
    const detail = await this.getDetail({lawSerialNo, effectiveDate})
    return toLawDocument(detail, lawSerialNo)
  }

  // 조문으로 나눠 저장할 때 쓰는 법령 본문. 원본 응답을 함께 준다
  async getContent(
    serialNo: string,
    effectiveDate: string,
  ): Promise<DocumentContent<ReturnType<typeof toLawBody>>> {
    const body = toLawBody(
      await this.getDetail({lawSerialNo: serialNo, effectiveDate}),
    )
    return toDocumentContent(body, body, this.authKey())
  }

  // 법 조문이 하위 법령·행정규칙·자치법규에 맡긴 내용의 법제처 원본 응답
  getDelegatedRaw(params: DelegatedLawParams): Promise<unknown> {
    return this.fetchRaw(delegatedLawUrl(params, this.authKey()))
  }

  // 자치법규와 연계된 법령 목록의 법제처 원본 응답
  getLinkedLawsRaw(params: LinkedLawParams): Promise<unknown> {
    return this.fetchRaw(linkedLawUrl(params, this.authKey()))
  }

  // 법 조문에 연결된 조례 조문 목록의 법제처 원본 응답
  getOrdinanceLinksRaw(params: OrdinanceLinkParams): Promise<unknown> {
    return this.fetchRaw(ordinanceLinkUrl(params, this.authKey()))
  }

  // 법령의 조마다 하위 법령·행정규칙에 맡긴 곳과 인용한 곳
  async getDelegatingArticles(lawId: string): Promise<DelegatingArticle[]> {
    const response = await this.getDelegatedRaw({lawId, format: 'JSON'})
    return toDelegatingArticles(response, lawId)
  }

  // 법령의 조에 연결된 전국 자치법규의 조. 일부만 받은 목록으로는 연결이 빠진 것을 알 수 없어 실패시킨다
  async getOrdinanceLinks(lawId: string): Promise<OrdinanceLink[]> {
    const fetchPage = async (currentPage: number) =>
      toOrdinanceLinkPage(
        await this.getOrdinanceLinksRaw({
          lawId,
          currentPage,
          pageSize: ORDINANCE_LINK_MAX_PAGE_SIZE,
          sort: 'lasc',
          format: 'JSON',
        }),
      )
    const first = await fetchPage(1)
    const lastPage = Math.ceil(first.totalCount / ORDINANCE_LINK_MAX_PAGE_SIZE)
    const items = [...first.items]
    for (const pages of chunk(range(2, lastPage + 1), LINK_PAGE_CONCURRENCY)) {
      const results = await Promise.all(pages.map(fetchPage))
      items.push(...results.flatMap((result) => result.items))
    }
    LawResponseError.assert(items.length >= first.totalCount, undefined, {
      reason: '목록이 끝까지 오지 않음',
    })
    return items
  }

  private async fetchRaw(url: string): Promise<unknown> {
    return toRawResponse(
      await fetchJson(url, LawConnectionError, RAW_FETCH_OPTIONS),
      this.authKey(),
    )
  }

  private authKey(): string {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    LawConfigError.assert(key, undefined, {env: 'OPEN_LAW_GO_KR_KEY'})
    return key
  }

  // 검색어로 나온 모든 페이지를 받는다. 검색어를 포함하는 다른 법령도 함께 나온다.
  // lawId를 주면 그 법령만 나온다. 전체 건수만큼 받지 못하고 끝났으면 isComplete가 false다
  async searchAll(
    keyword: string,
    statuses?: LawStatus[],
    lawId?: string,
  ): Promise<{items: LawSearchItem[]; isComplete: boolean}> {
    const items: LawSearchItem[] = []
    for (let page = 1; ; page++) {
      const result = await this.search({
        keyword,
        statuses,
        lawId,
        currentPage: page,
        pageSize: LAW_SEARCH_MAX_PAGE_SIZE,
      })
      items.push(...result.items)
      const isEmptyPage = result.items.length === 0
      const isLastPage = page * LAW_SEARCH_MAX_PAGE_SIZE >= result.totalCount
      if (isEmptyPage || isLastPage) {
        return {items, isComplete: items.length >= result.totalCount}
      }
    }
  }
}
