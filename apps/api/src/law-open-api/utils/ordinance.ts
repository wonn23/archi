import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {toDateRange} from '@/common/utils/date-range'
import type {LawSort} from '@/common/constants/law-sorts'
import type {OrdinanceKindCode} from '@/law-open-api/constants/ordinance-kinds'
import type {
  OrdinanceSearchScope,
  OrdinanceVersionScope,
} from '@/law-open-api/dto/ordinance-search-request.dto'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {
  assertNotHtml,
  toDate,
  toDetailPath,
} from '@/common/utils/open-law-response'
import {parseOpenLawList} from '@/common/utils/open-law-xml'
import {ordinanceSourceUrl} from '@/common/utils/law-source-url'
import type {OrdinanceSummary} from '@archi/types'
import {isNil, isPlainObject, omitBy} from 'lodash'

// 목록 조회 한 번에 받을 수 있는 최대 건수
export const ORDINANCE_SEARCH_MAX_PAGE_SIZE = 100

export const ORDINANCE_VERSION_SCOPE_CODES: Record<
  OrdinanceVersionScope,
  string
> = {
  최신공포본: '1',
  전체버전: '2',
}

export const ORDINANCE_SEARCH_SCOPES_CODES: Record<
  OrdinanceSearchScope,
  string
> = {
  LAW_NAME: '1',
  BODY: '2',
}

export const toOrdinanceVersionScopeParam = (
  versionScope: OrdinanceVersionScope,
) => ORDINANCE_VERSION_SCOPE_CODES[versionScope]

export const toOrdinanceSearchScopeParam = (
  searchScope: OrdinanceSearchScope,
) => ORDINANCE_SEARCH_SCOPES_CODES[searchScope]

export interface OrdinanceSearchParams {
  keyword: string
  searchScope: OrdinanceSearchScope
  versionScope: OrdinanceVersionScope
  currentPage: number
  pageSize: number
  sort: LawSort
  kind?: OrdinanceKindCode
  // 자치법규 분야코드(ordinFd)
  fieldCode?: number
  // 시행일자·공포일자 범위(YYYYMMDD). 시작일·종료일을 함께 줘야 적용한다
  effectiveFrom?: string
  effectiveTo?: string
  promulgatedFrom?: string
  promulgatedTo?: string
  orgCode?: string
  subOrgCode?: string
}

// 자치법규 조회 대상. 검색어와 지자체(시·도, 시·군·구) 기관코드로 좁힌다
export interface OrdinanceSyncTarget {
  keyword: string
  orgCode?: string
  subOrgCode?: string
  kind?: OrdinanceKindCode
}

// 법제처 자치법규 목록 조회 응답의 자치법규 한 건
export interface OrdinanceSearchItem {
  // 결과 순번
  id: string
  자치법규ID: string
  자치법규일련번호: string
  자치법규명: string
  자치법규분야명: string
  자치법규종류: string
  자치법규상세링크: string
  지자체기관명: string
  공포번호: string
  제개정구분명: string
  참조데이터구분: string
  // 시행일자·공포일자는 YYYYMMDD
  시행일자: string
  공포일자: string
}

export const toOrdinanceSearchUrl = (
  params: OrdinanceSearchParams,
  key: string,
) => {
  const {
    keyword,
    searchScope,
    pageSize,
    currentPage,
    sort,
    versionScope,
    effectiveFrom,
    effectiveTo,
    promulgatedFrom,
    promulgatedTo,
    orgCode,
    subOrgCode,
    kind,
    fieldCode,
  } = params
  const query = omitBy(
    {
      OC: key,
      target: 'ordin',
      // JSON은 강조된 공포번호의 순서를 잃는다(parseOpenLawList)
      type: 'XML',
      nw: toOrdinanceVersionScopeParam(versionScope),
      search: toOrdinanceSearchScopeParam(searchScope),
      query: keyword,
      display: String(pageSize),
      page: String(currentPage),
      sort,
      efYd: toDateRange(effectiveFrom, effectiveTo),
      ancYd: toDateRange(promulgatedFrom, promulgatedTo),
      org: orgCode,
      sborg: subOrgCode,
      knd: kind,
      ordinFd: fieldCode,
    },
    isNil,
  ) as Record<string, string>
  return `${LAW_OPEN_DATA_SEARCH_URL}?${new URLSearchParams(query)}`
}

export interface OrdinanceDetailParams {
  ordinanceId?: string
  ordinanceSerialNo?: string
}

export const toOrdinanceDetailUrl = (
  params: OrdinanceDetailParams,
  key: string,
  type: 'JSON' | 'XML' = 'JSON',
) => {
  const {ordinanceId, ordinanceSerialNo} = params
  const query = omitBy(
    {
      OC: key,
      target: 'ordin',
      type,
      ID: ordinanceId,
      MST: ordinanceSerialNo,
    },
    isNil,
  ) as Record<string, string>
  return `${LAW_OPEN_DATA_SERVICE_URL}?${new URLSearchParams(query)}`
}

export interface OrdinanceSearchPage {
  totalCount: number
  items: OrdinanceSearchItem[]
}

interface OrdinanceSearchResponse {
  OrdinSearch?: {
    resultCode?: string
    resultMsg?: string
    totalCnt?: string
    law?: OrdinanceSearchItem | OrdinanceSearchItem[]
  }
  // 인증 실패 같은 오류는 OrdinSearch 없이 result·msg만 온다
  result?: string
  msg?: string
}

// 목록 조회 응답에서 전체 건수와 자치법규 목록을 꺼낸다. 결과가 한 건이면 법제처가 배열이 아닌 객체로 준다
export const toOrdinanceSearchPage = (
  response: unknown,
): OrdinanceSearchPage => {
  const parsed = parseOpenLawList(response)
  assertNotHtml(parsed)
  const {
    OrdinSearch: search,
    result,
    msg,
  } = (parsed ?? {}) as OrdinanceSearchResponse
  LawResultError.assert(result === undefined, `${result} ${msg ?? ''}`.trim())
  LawResponseError.assert(search)
  LawResultError.assert(
    search.resultCode === '00',
    `${search.resultMsg} (${search.resultCode})`,
  )
  const totalCount = Number(search.totalCnt)
  LawResponseError.assert(Number.isInteger(totalCount), undefined, {
    field: 'totalCnt',
  })
  const items = search.law ?? []
  return {totalCount, items: Array.isArray(items) ? items : [items]}
}

// 본문 조회 응답이 자치법규 JSON인지 확인한다. 인증 실패 같은 오류는 result·msg만 오고,
// ID·일련번호가 맞지 않으면 자치법규기본정보가 없다
export const toOrdinanceDetail = (response: unknown) => {
  assertNotHtml(response)
  LawResponseError.assert(isPlainObject(response))
  const {result, msg, LawService} = response as {
    result?: string
    msg?: string
    LawService?: {자치법규기본정보?: unknown}
  }
  LawResultError.assert(result === undefined, `${result} ${msg ?? ''}`.trim())
  LawNotFoundError.assert(
    LawService?.자치법규기본정보,
    '해당 자치법규를 찾지 못했습니다. 자치법규ID·자치법규일련번호가 맞는지 확인하세요',
  )
  return response as Record<string, unknown>
}

// 목록 조회 응답 한 건에서 얻는 자치법규 버전. 이름은 legal_document의 컬럼과 같다
export interface OrdinanceVersion {
  kind: '자치법규'
  sourceId: string
  serialNo: string
  name: string
  documentType: string
  localGovernment: string
  promulgationDate: string
  promulgationNo: string
  effectiveDate: string
  revisionType: string
  sourceUrl: string
}

// 목록 조회 응답 한 건을 저장할 값으로 바꾼다. 응답의 id는 결과 순번이라 버린다
export const toOrdinanceVersion = (
  item: OrdinanceSearchItem,
): OrdinanceVersion => ({
  kind: '자치법규',
  sourceId: item.자치법규ID,
  serialNo: item.자치법규일련번호,
  name: item.자치법규명,
  documentType: item.자치법규종류,
  localGovernment: item.지자체기관명,
  promulgationDate: toDate(item.공포일자),
  promulgationNo: item.공포번호,
  effectiveDate: toDate(item.시행일자),
  revisionType: item.제개정구분명,
  sourceUrl: toDetailPath(item.자치법규상세링크),
})

// 응답 한 건을 검색 결과로 바꾼다. 상세링크에는 인증키(OC)가 들어 있어 싣지 않는다
export const toOrdinanceSummary = (
  item: OrdinanceSearchItem,
): OrdinanceSummary => ({
  ordinanceSerialNo: item.자치법규일련번호,
  name: item.자치법규명,
  kindName: item.자치법규종류,
  localGovernmentName: item.지자체기관명,
  promulgationNo: item.공포번호,
  revisionType: item.제개정구분명,
  promulgationDate: toDate(item.공포일자),
  effectiveDate: toDate(item.시행일자),
  sourceUrl: ordinanceSourceUrl(item.자치법규일련번호),
})
