import {isNil, isPlainObject, omitBy} from 'lodash'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {
  DEFAULT_LAW_STATUSES,
  type LawSearchScope,
} from '@/legal/law-open-api/dto/law-search-request.dto'
import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {lawSourceUrl} from '@/common/utils/law-source-url'
import {toDateRange} from '@/common/utils/date-range'
import {
  assertNotHtml,
  emptyToNull,
  toDate,
  toDetailPath,
} from '@/common/utils/open-law-response'
import type {LawSort} from '@/common/constants/law-sorts'
import {LAW_STATUSES, type LawStatus} from '@/common/constants/law-statuses'
import type {LawDetail, LawSummary} from '@archi/types'

// 목록 조회 한 번에 받을 수 있는 최대 건수
export const LAW_SEARCH_MAX_PAGE_SIZE = 100

// 법제처 목록 조회 API의 nw 코드
export const LAW_STATUS_CODES: Record<LawStatus, string> = {
  연혁: '1',
  시행예정: '2',
  현행: '3',
}

// 법제처 목록 조회 API의 search 코드
export const LAW_SEARCH_SCOPE_CODES: Record<LawSearchScope, string> = {
  LAW_NAME: '1',
  BODY: '2',
}

// 법령 시점을 nw 값("2,3")으로 바꾼다. 비어 있으면 시행예정·현행으로 조회한다
export const toLawStatusParam = (statuses?: LawStatus[]) =>
  (statuses?.length ? statuses : DEFAULT_LAW_STATUSES)
    .map((status) => LAW_STATUS_CODES[status])
    .sort()
    .join(',')

// 법제처 목록 조회 응답의 법령 한 건
export interface LawSearchItem {
  id: string
  현행연혁코드: string
  법령일련번호: string
  자법타법여부: string
  법령상세링크: string
  법령명한글: string
  법령구분명: string
  소관부처명: string
  공포번호: string
  제개정구분명: string
  소관부처코드: string
  법령ID: string
  공동부령정보: string
  시행일자: string
  공포일자: string
  법령약칭명: string
}

// 목록 조회 응답 한 건에서 얻는 법령 버전. 이름은 legal_document의 컬럼과 같다
export interface LawVersion {
  kind: '법령'
  sourceId: string
  serialNo: string
  name: string
  documentType: string
  ministry: string
  promulgationDate: string
  promulgationNo: string
  effectiveDate: string
  revisionType: string
  abbreviation: string | null
  sourceUrl: string
}

// 법제처 목록 조회 응답 한 건을 저장할 값으로 바꾼다. 응답의 id는 결과 순번이라 버린다
export const toLawVersion = (item: LawSearchItem): LawVersion => ({
  kind: '법령',
  sourceId: item.법령ID,
  serialNo: item.법령일련번호,
  name: item.법령명한글,
  abbreviation: emptyToNull(item.법령약칭명),
  documentType: item.법령구분명,
  ministry: item.소관부처명,
  promulgationNo: item.공포번호,
  revisionType: item.제개정구분명,
  promulgationDate: toDate(item.공포일자),
  effectiveDate: toDate(item.시행일자),
  sourceUrl: toDetailPath(item.법령상세링크),
})

// 응답 한 건을 검색 결과로 바꾼다. 상세링크에는 인증키(OC)가 들어 있어 싣지 않는다
export const toLawSummary = (item: LawSearchItem): LawSummary => {
  const status = LAW_STATUSES.find((name) => name === item.현행연혁코드)
  LawResponseError.assert(status, undefined, {field: '현행연혁코드'})
  const {
    serialNo,
    name,
    documentType,
    ministry,
    promulgationNo,
    revisionType,
    promulgationDate,
    effectiveDate,
  } = toLawVersion(item)
  return {
    lawSerialNo: serialNo,
    name,
    status,
    kindName: documentType,
    ministryName: ministry,
    promulgationNo,
    revisionType,
    promulgationDate,
    effectiveDate,
    sourceUrl: lawSourceUrl(serialNo, item.시행일자),
  }
}

export interface LawSearchParams {
  keyword: string
  // 없으면 법령명으로 찾는다
  searchScope?: LawSearchScope
  currentPage: number
  pageSize: number
  statuses?: LawStatus[]
  lawId?: string
  sort?: LawSort
  // 시행일자·공포일자 범위(YYYYMMDD). 시작일·종료일을 함께 줘야 적용한다
  effectiveFrom?: string
  effectiveTo?: string
  promulgatedFrom?: string
  promulgatedTo?: string
}

export interface LawSearchPage {
  totalCount: number
  items: LawSearchItem[]
}

export const lawSearchUrl = (params: LawSearchParams, key: string) => {
  const {
    keyword,
    searchScope = 'LAW_NAME',
    statuses,
    lawId,
    pageSize,
    currentPage,
    sort,
    effectiveFrom,
    effectiveTo,
    promulgatedFrom,
    promulgatedTo,
  } = params
  const query = omitBy(
    {
      OC: key,
      target: 'eflaw',
      type: 'JSON',
      search: LAW_SEARCH_SCOPE_CODES[searchScope],
      query: keyword,
      nw: toLawStatusParam(statuses),
      LID: lawId,
      display: String(pageSize),
      page: String(currentPage),
      sort,
      efYd: toDateRange(effectiveFrom, effectiveTo),
      ancYd: toDateRange(promulgatedFrom, promulgatedTo),
    },
    isNil,
  ) as Record<string, string>
  return `${LAW_OPEN_DATA_SEARCH_URL}?${new URLSearchParams(query)}`
}

interface LawSearchResponse {
  LawSearch?: {
    resultCode?: string
    resultMsg?: string
    totalCnt?: string
    law?: LawSearchItem | LawSearchItem[]
  }
  // 인증 실패 같은 오류는 LawSearch 없이 result·msg만 온다
  result?: string
  msg?: string
}

// 목록 조회 응답에서 전체 건수와 법령 목록을 꺼낸다. 결과가 한 건이면 법제처가 배열이 아닌 객체로 준다
export const toLawSearchPage = (response: unknown): LawSearchPage => {
  assertNotHtml(response)
  const {LawSearch: search, result, msg} = (response ?? {}) as LawSearchResponse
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

// 법령일련번호와 시행일자(lawSerialNo + effectiveDate), 또는 법령ID(lawId) 중 하나는 있어야 한다. DTO가 검증한다
// 시행일자는 기준일이 아니라 그 버전의 시행일자와 정확히 같아야 한다
export interface LawDetailParams {
  lawSerialNo?: string
  lawId?: string
  effectiveDate?: string
  // 조 번호 6자리. 없으면 법령 전체
  articleNumber?: string
}

// 현행법령(시행일) 본문 조회 URL. 목록(lawSearch.do)이 아니라 본문(lawService.do)을 부른다. 인증키(OC)가 들어가므로 로그에 남기지 않는다
export const lawDetailUrl = (params: LawDetailParams, key: string) => {
  const {lawId, lawSerialNo, effectiveDate, articleNumber} = params
  const query = omitBy(
    {
      OC: key,
      target: 'eflaw',
      type: 'JSON',
      ID: lawId,
      MST: lawSerialNo,
      efYd: effectiveDate,
      JO: articleNumber,
    },
    isNil,
  ) as Record<string, string>
  return `${LAW_OPEN_DATA_SERVICE_URL}?${new URLSearchParams(query)}`
}

// 법제처는 MST와 시행일자가 맞지 않아도 신청 문제와 같은 "미신청" HTML을 보내므로 원인 후보를 함께 알린다
const DETAIL_HTML_HINT =
  '(신청이 되어 있다면 법령일련번호와 시행일자가 같은 버전인지 확인하세요)'

// 본문 조회 응답이 법령 JSON인지 확인한다. 인증 실패 같은 오류는 result·msg만 오고,
// 법령ID와 시행일자가 맞지 않으면 빈 객체({})가 온다
export const toLawDetail = (response: unknown): LawDetail => {
  assertNotHtml(response, DETAIL_HTML_HINT)
  LawResponseError.assert(isPlainObject(response))
  const {
    result,
    msg,
    법령: law,
  } = response as {
    result?: string
    msg?: string
    법령?: unknown
  }
  LawResultError.assert(result === undefined, `${result} ${msg ?? ''}`.trim())
  LawNotFoundError.assert(law)
  return response as LawDetail
}
