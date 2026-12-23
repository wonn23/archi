import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {toDateRange} from '@/common/utils/date-range'
import type {LawSort} from '@/common/constants/law-sorts'
import type {OrdinanceKindCode} from '@/ordinance/constants/ordinance-kinds'
import type {
  OrdinanceSearchScope,
  OrdinanceVersionScope,
} from '@/ordinance/dto/ordinance-search-request.dto'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {
  assertNotHtml,
  emptyToNull,
  toDate,
  toDetailPath,
} from '@/common/utils/open-law-response'
import {ordinanceSourceUrl} from '@/common/utils/law-source-url'
import type {OrdinanceSummary} from '@archi/types'
import type {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {isNil, isPlainObject, omitBy, orderBy, uniqBy} from 'lodash'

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

// 주기적으로 저장할 자치법규 조회 대상. 검색어와 지자체(시·도, 시·군·구) 기관코드로 좁힌다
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
      type: 'JSON',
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
  assertNotHtml(response)
  const {
    OrdinSearch: search,
    result,
    msg,
  } = (response ?? {}) as OrdinanceSearchResponse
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

// 목록 조회 응답 한 건에서 얻는 ordinances 엔티티 값. 최신공포본인지는 응답에 없어 저장할 때 정한다
export type OrdinanceVersion = Omit<
  Ordinance,
  'id' | 'isLatestPromulgated' | 'contentFetchedAt' | 'createdAt' | 'updatedAt'
>

// 목록 조회 응답 한 건을 ordinances 엔티티 값으로 바꾼다. 응답의 id는 결과 순번이라 버린다
export const toOrdinanceEntity = (
  item: OrdinanceSearchItem,
): OrdinanceVersion => ({
  ordinanceId: item.자치법규ID,
  ordinanceSerialNo: item.자치법규일련번호,
  name: item.자치법규명,
  fieldName: emptyToNull(item.자치법규분야명),
  kindName: item.자치법규종류,
  localGovernmentName: item.지자체기관명,
  promulgationNo: item.공포번호,
  revisionType: item.제개정구분명,
  referenceDataType: emptyToNull(item.참조데이터구분),
  promulgationDate: toDate(item.공포일자),
  effectiveDate: toDate(item.시행일자),
  detailPath: toDetailPath(item.자치법규상세링크),
})

// 저장할 버전마다 최신공포본인지 적는다. latest는 최신공포본 조회 결과, others는 그 밖의 버전이다.
// 참조데이터구분은 뜻이 안내 문서에 없어 쓰지 않는다. latest에 같은 자치법규가 둘 이상이면 가장 늦게 공포된 하나만 고른다
export const markLatestPromulgated = (
  latest: readonly OrdinanceVersion[],
  others: readonly OrdinanceVersion[],
): (OrdinanceVersion & Pick<Ordinance, 'isLatestPromulgated'>)[] => {
  const newest = uniqBy(
    orderBy(
      latest,
      ['promulgationDate', (version) => Number(version.ordinanceSerialNo)],
      ['desc', 'desc'],
    ),
    'ordinanceId',
  )
  const newestSerialNos = new Set(
    newest.map(({ordinanceSerialNo}) => ordinanceSerialNo),
  )
  // PostgreSQL은 한 번의 upsert에 같은 키가 두 번 들어 있으면 실패하므로 중복을 뺀다
  return uniqBy([...latest, ...others], 'ordinanceSerialNo').map((version) => ({
    ...version,
    isLatestPromulgated: newestSerialNos.has(version.ordinanceSerialNo),
  }))
}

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
