import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {toLawFileUrl, toList, toText} from '@/common/utils/legal-blocks'
import type {LawSort} from '@/common/constants/law-sorts'
import {toDateRange} from '@/common/utils/date-range'
import {administrativeRuleSourceUrl} from '@/common/utils/law-source-url'
import {assertNotHtml, toDate} from '@/common/utils/open-law-response'
import {parseOpenLawList} from '@/common/utils/open-law-xml'
import {
  ADMINISTRATIVE_RULE_KIND_CODES,
  ADMINISTRATIVE_RULE_SEARCH_SCOPE_CODES,
  ADMINISTRATIVE_RULE_VERSION_SCOPE_CODES,
  type AdministrativeRuleKind,
  type AdministrativeRuleSearchScope,
  type AdministrativeRuleVersionScope,
} from '@/law-open-api/constants/administrative-rule-search'
import type {LawAnnex} from '@/law-open-api/utils/law-document'
import type {AdministrativeRuleSummary} from '@archi/types'
import {isNil, isPlainObject, omitBy} from 'lodash'

// 행정규칙(고시·훈령·예규) 요청 주소 조립과 응답 해석

/** 목록 조회 한 번에 받을 수 있는 최대 건수 */
export const ADMINISTRATIVE_RULE_SEARCH_MAX_PAGE_SIZE = 100

export interface AdministrativeRuleSearchParams {
  /** 없으면 나머지 조건에 맞는 모든 행정규칙을 찾는다 */
  keyword?: string
  /** 없으면 행정규칙명에서 찾는다 */
  searchScope?: AdministrativeRuleSearchScope
  versionScope: AdministrativeRuleVersionScope
  kind?: AdministrativeRuleKind
  /** 소관부처 코드 7자리 */
  orgCode?: string
  /** 발령번호(예: 2024-1066) */
  issueNo?: string
  // 발령일자·수정일자 범위(YYYYMMDD). 시작일·종료일을 함께 줘야 적용한다
  issuedFrom?: string
  issuedTo?: string
  modifiedFrom?: string
  modifiedTo?: string
  sort?: LawSort
  currentPage: number
  pageSize: number
}

/** 둘 중 하나는 있어야 한다. DTO가 검증한다. 둘 다 있으면 일련번호를 쓴다 */
export interface AdministrativeRuleDetailParams {
  /** 행정규칙일련번호. 버전마다 다르다 */
  administrativeRuleSerialNo?: string
  /** 행정규칙ID. 현행 버전을 찾는다 */
  administrativeRuleId?: string
}

/** 목록 응답의 한 건. 시행일자·발령일자는 YYYYMMDD */
export interface AdministrativeRuleSearchItem {
  행정규칙ID: string
  행정규칙일련번호: string
  행정규칙명: string
  행정규칙종류: string
  현행연혁구분: string
  소관부처명: string
  발령번호: string
  발령일자: string
  시행일자: string
  제개정구분명: string
}

export interface AdministrativeRuleSearchPage {
  totalCount: number
  items: AdministrativeRuleSearchItem[]
}

/** 저장하기 좋게 맞춘 행정규칙 본문 */
export interface AdministrativeRuleBody {
  기본정보: {
    행정규칙ID: string
    행정규칙일련번호: string
    행정규칙명: string
    발령번호: string
    발령일자: string
    시행일자: string
    제개정구분명: string
    /** N이면 조로 나뉘지 않은 글이라 조문내용이 한 덩어리로 온다 */
    조문형식여부: string
  }
  /** 조와 장·절 제목마다 한 줄. 항·호는 줄바꿈 없이 붙어 있다 */
  조문내용: string[]
  부칙: {공포일자: string; 공포번호: string; 내용: string}[]
  /** 별지 서식(별표구분 '별지')도 들어 있다 */
  별표: LawAnnex[]
  첨부파일: {name: string; url: string}[]
}

export const administrativeRuleSearchUrl = (
  params: AdministrativeRuleSearchParams,
  key: string,
): string => {
  const {
    keyword,
    searchScope = '행정규칙명',
    versionScope,
    kind,
    orgCode,
    issueNo,
    issuedFrom,
    issuedTo,
    modifiedFrom,
    modifiedTo,
    sort,
    currentPage,
    pageSize,
  } = params
  const query = omitBy(
    {
      OC: key,
      target: 'admrul',
      // JSON은 강조된 발령번호의 순서를 잃는다(parseOpenLawList)
      type: 'XML',
      search: ADMINISTRATIVE_RULE_SEARCH_SCOPE_CODES[searchScope],
      query: keyword,
      nw: ADMINISTRATIVE_RULE_VERSION_SCOPE_CODES[versionScope],
      knd: kind && ADMINISTRATIVE_RULE_KIND_CODES[kind],
      org: orgCode,
      // 법제처는 제2024-1066호를 20241066으로 받는다
      nb: issueNo?.replaceAll('-', ''),
      prmlYd: toDateRange(issuedFrom, issuedTo),
      modYd: toDateRange(modifiedFrom, modifiedTo),
      sort,
      display: String(pageSize),
      page: String(currentPage),
    },
    isNil,
  ) as Record<string, string>
  return `${LAW_OPEN_DATA_SEARCH_URL}?${new URLSearchParams(query)}`
}

/** 본문 주소. 법제처 요청 변수 ID가 행정규칙일련번호이고, 행정규칙ID는 LID다 */
export const administrativeRuleDetailUrl = (
  params: AdministrativeRuleDetailParams,
  key: string,
): string => {
  const {administrativeRuleSerialNo, administrativeRuleId} = params
  const query = new URLSearchParams({
    OC: key,
    target: 'admrul',
    type: 'JSON',
    ...(administrativeRuleSerialNo
      ? {ID: administrativeRuleSerialNo}
      : {LID: administrativeRuleId ?? ''}),
  })
  return `${LAW_OPEN_DATA_SERVICE_URL}?${query}`
}

// 인증 실패 같은 오류는 HTML이나 result·msg로 온다
const assertNoError = (response: unknown): void => {
  assertNotHtml(response)
  LawResponseError.assert(isPlainObject(response))
  const {result, msg} = response as {result?: string; msg?: string}
  LawResultError.assert(result === undefined, `${result} ${msg ?? ''}`.trim())
}

export const toAdministrativeRuleSearchPage = (
  response: unknown,
): AdministrativeRuleSearchPage => {
  const parsed = parseOpenLawList(response)
  assertNoError(parsed)
  const {AdmRulSearch: search} = parsed as {
    AdmRulSearch?: {
      resultCode?: string
      resultMsg?: string
      totalCnt?: string
      admrul?: AdministrativeRuleSearchItem | AdministrativeRuleSearchItem[]
    }
  }
  LawResponseError.assert(search)
  const {resultCode, resultMsg, totalCnt, admrul} = search
  LawResultError.assert(resultCode === '00', `${resultMsg} (${resultCode})`)
  const totalCount = Number(totalCnt)
  LawResponseError.assert(Number.isInteger(totalCount), undefined, {
    field: 'totalCnt',
  })
  return {totalCount, items: toList(admrul)}
}

/** 응답 한 건을 검색 결과로 바꾼다. 상세링크에는 인증키(OC)가 들어 있어 싣지 않는다 */
export const toAdministrativeRuleSummary = (
  item: AdministrativeRuleSearchItem,
): AdministrativeRuleSummary => ({
  administrativeRuleSerialNo: item.행정규칙일련번호,
  administrativeRuleId: item.행정규칙ID,
  name: item.행정규칙명,
  status: item.현행연혁구분,
  kindName: item.행정규칙종류,
  ministryName: item.소관부처명,
  issueNo: item.발령번호,
  revisionType: item.제개정구분명,
  issuedDate: toDate(item.발령일자),
  effectiveDate: toDate(item.시행일자),
  sourceUrl: administrativeRuleSourceUrl(item.행정규칙일련번호),
})

/** 응답에서 본문을 꺼낸다. 없는 번호면 {"Law": "일치하는 행정규칙이 없습니다…"}가 온다 */
export const toAdministrativeRuleDetail = (response: unknown): object => {
  assertNoError(response)
  const {AdmRulService: detail, Law: message} = response as {
    AdmRulService?: object
    Law?: unknown
  }
  LawNotFoundError.assert(message === undefined, '해당 행정규칙이 없습니다')
  LawResponseError.assert(detail)
  return detail
}

/** 한 건이면 배열이 아닌 값으로 오는 목록과, 나란한 배열로 오는 부칙·첨부파일을 맞춘다 */
export const toAdministrativeRuleBody = (
  detail: object,
): AdministrativeRuleBody => {
  const {행정규칙기본정보, 조문내용, 부칙, 별표, 첨부파일} = detail as {
    행정규칙기본정보?: AdministrativeRuleBody['기본정보']
    조문내용?: string | string[]
    부칙?: {
      부칙공포일자?: string | string[]
      부칙공포번호?: string | string[]
      부칙내용?: unknown
    }
    별표?: {별표단위?: LawAnnex | LawAnnex[]}
    첨부파일?: {
      첨부파일링크?: string | string[]
      첨부파일명?: string | string[]
    }
  }
  LawResponseError.assert(행정규칙기본정보, undefined, {
    field: '행정규칙기본정보',
  })
  const supplementDates = toList(부칙?.부칙공포일자)
  const supplementNos = toList(부칙?.부칙공포번호)
  const fileNames = toList(첨부파일?.첨부파일명)
  return {
    기본정보: 행정규칙기본정보,
    조문내용: toList(조문내용).map((text) => toText(text).trim()),
    부칙: toList(부칙?.부칙내용).map((text, index) => ({
      공포일자: supplementDates[index] ?? '',
      공포번호: supplementNos[index] ?? '',
      내용: toText(text).trim(),
    })),
    별표: toList(별표?.별표단위),
    첨부파일: toList(첨부파일?.첨부파일링크).flatMap((link, index) => {
      const url = toLawFileUrl(link)
      return url ? [{name: fileNames[index] ?? '', url}] : []
    }),
  }
}
