import {isNil, isString, omitBy} from 'lodash'
import {LawNotFoundError} from '@/common/errors/law.error'
import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {assertNotHtml} from '@/common/utils/open-law-response'
import type {LinkSort} from '@/legal/law-open-api/constants/link-sorts'
import type {RawFormat} from '@/legal/law-open-api/constants/raw-formats'
import {withoutAuthKey} from '@/legal/law-open-api/utils/document-content'

// lawId와 lawSerialNo 중 하나는 있어야 한다. DTO가 검증한다
export interface DelegatedLawParams {
  lawId?: string
  lawSerialNo?: string
  format: RawFormat
}

export interface LinkedLawParams {
  // 법령명 검색어
  keyword?: string
  currentPage: number
  pageSize: number
  sort: LinkSort
  format: RawFormat
}

export interface OrdinanceLinkParams extends LinkedLawParams {
  lawId?: string
  // 조 번호 4자리. 없으면 모든 조
  articleNumber?: string
  // 조 가지번호 2자리
  articleBranchNumber?: string
}

const toUrl = (base: string, params: Record<string, string | undefined>) =>
  `${base}?${new URLSearchParams(omitBy(params, isNil) as Record<string, string>)}`

// 위임법령 조회 URL. 조 번호로 좁히는 요청 변수가 없어 법령 전체가 온다
export const delegatedLawUrl = (params: DelegatedLawParams, key: string) => {
  const {lawId, lawSerialNo, format} = params
  return toUrl(LAW_OPEN_DATA_SERVICE_URL, {
    OC: key,
    target: 'lsDelegated',
    type: format,
    ID: lawId,
    MST: lawSerialNo,
  })
}

const toLinkQuery = (params: LinkedLawParams) => {
  const {keyword, currentPage, pageSize, sort, format} = params
  return {
    type: format,
    query: keyword,
    display: String(pageSize),
    page: String(currentPage),
    sort,
  }
}

// 법령 자치법규 연계 목록 조회 URL. 자치법규와 연계된 법령만 나온다
export const linkedLawUrl = (params: LinkedLawParams, key: string) =>
  toUrl(LAW_OPEN_DATA_SEARCH_URL, {
    OC: key,
    target: 'lnkLs',
    ...toLinkQuery(params),
  })

// 연계 법령별 조례 조문 목록 조회 URL. 법제처 요청 변수 knd에 법령ID를 넣는다
export const ordinanceLinkUrl = (params: OrdinanceLinkParams, key: string) => {
  const {lawId, articleNumber, articleBranchNumber} = params
  return toUrl(LAW_OPEN_DATA_SEARCH_URL, {
    OC: key,
    target: 'lnkLsOrdJo',
    ...toLinkQuery(params),
    knd: lawId,
    JO: articleNumber,
    JOBR: articleBranchNumber,
  })
}

const isXml = (response: unknown) =>
  isString(response) && response.trimStart().startsWith('<?xml')

// 원본 응답에서 인증키만 빼고 그대로 돌려준다. JSON이면 객체, XML이면 문자열이다.
// 없는 법령이면 법제처가 빈 본문을 보내고, 인증 실패 같은 오류는 HTML로 보낸다
export const toRawResponse = (response: unknown, key: string): unknown => {
  LawNotFoundError.assert(response)
  if (!isXml(response)) assertNotHtml(response)
  return withoutAuthKey(response, key)
}
