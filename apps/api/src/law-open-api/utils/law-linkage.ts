import {isNil, isString, omitBy} from 'lodash'
import {LawNotFoundError, LawResponseError} from '@/common/errors/law.error'
import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {toList} from '@/common/utils/legal-blocks'
import {assertNotHtml} from '@/common/utils/open-law-response'
import type {LinkSort} from '@/law-open-api/constants/link-sorts'
import type {RawFormat} from '@/law-open-api/constants/raw-formats'
import {withoutAuthKey} from '@/law-open-api/utils/document-content'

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

/** 목록 조회 한 번에 받을 수 있는 최대 건수 */
export const ORDINANCE_LINK_MAX_PAGE_SIZE = 100

type OneOrMany<T> = T | T[]

/** 위임하거나 인용한 곳 하나. 조문번호가 0이면 조를 정하지 않고 법 이름만 가리킨다 */
export interface DelegatedArticle {
  위임법령조문번호: string
  위임법령조문가지번호?: string
  위임법령조문제목?: string
  /** 위임한 쪽의 글 가운데 연결을 찾은 부분(예: 「사도법」, 대통령령으로 정하는) */
  라인텍스트?: string
  링크텍스트?: string
  조항호목?: string
}

/** 법이 여럿이면 제목·구분이 배열이고, 조문정보는 어느 법의 것인지 적지 않은 채 한 목록으로 온다 */
export interface DelegationGroup {
  위임구분?: OneOrMany<string>
  위임법령제목?: OneOrMany<string>
  위임법령조문정보?: OneOrMany<DelegatedArticle>
  위임행정규칙조문정보?: OneOrMany<{위임행정규칙제목: string}>
}

/** 위임한 법의 조 하나와 그 조에서 나간 연결 */
export interface DelegatingArticle {
  조정보: {조문번호: string; 조문가지번호?: string; 조문제목?: string}
  위임정보?: OneOrMany<DelegationGroup>
}

export interface OrdinanceLink {
  자치법규ID: string
  자치법규일련번호: string
  /** 제34조, 전체 */
  자치법규조번호: string
  /** 제58조 */
  법령조번호: string
}

/** 위임법령 응답(JSON)에서 조마다의 연결을 꺼낸다 */
export const toDelegatingArticles = (
  response: unknown,
  lawId: string,
): DelegatingArticle[] => {
  const {lsDelegated} = (response ?? {}) as {
    lsDelegated?: {
      법령?: {
        법령정보?: {법령ID?: string}
        위임조문정보?: OneOrMany<DelegatingArticle>
      }
    }
  }
  const law = lsDelegated?.법령
  LawResponseError.assert(law?.법령정보?.법령ID === lawId, undefined, {
    field: '법령정보',
  })
  return toList(law.위임조문정보)
}

export const toOrdinanceLinkPage = (
  response: unknown,
): {totalCount: number; items: OrdinanceLink[]} => {
  const {lnkOrdJoSearch: search} = (response ?? {}) as {
    lnkOrdJoSearch?: {totalCnt?: string; law?: OneOrMany<OrdinanceLink>}
  }
  const totalCount = Number(search?.totalCnt)
  LawResponseError.assert(search && Number.isInteger(totalCount), undefined, {
    field: 'totalCnt',
  })
  return {totalCount, items: toList(search.law)}
}
