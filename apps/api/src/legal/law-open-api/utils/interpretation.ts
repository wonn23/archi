import type {InterpretationDocument, InterpretationSummary} from '@archi/types'
import {
  LAW_OPEN_DATA_SEARCH_URL,
  LAW_OPEN_DATA_SERVICE_URL,
} from '@/common/constants/law-api-urls'
import {LawResponseError, LawResultError} from '@/common/errors/law.error'
import {interpretationSourceUrl} from '@/common/utils/law-source-url'
import {toList} from '@/common/utils/legal-blocks'
import {assertNotHtml, toDate} from '@/common/utils/open-law-response'
import {parseOpenLawXml} from '@/common/utils/open-law-xml'
import type {InterpretationSearchScope} from '@/legal/law-open-api/dto/interpretation-search-request.dto'

// 법제처 목록 조회 API의 search 코드
const SEARCH_SCOPE_CODES: Record<InterpretationSearchScope, string> = {
  LAW_NAME: '1',
  BODY: '2',
}

export interface InterpretationSearchParams {
  keyword: string
  searchScope: InterpretationSearchScope
  currentPage: number
  pageSize: number
}

// 법제처 법령해석례 목록 조회 응답의 한 건. 법령해석례상세링크에는 인증키(OC)가 들어 있어 쓰지 않는다
interface InterpretationSearchItem {
  법령해석례일련번호: string
  안건명: string
  안건번호: string
  질의기관명: string
  회신기관명: string
  // 2008.01.18
  회신일자: string
}

interface InterpretationSearchResponse {
  Expc?: {
    resultCode?: string
    resultMsg?: string
    totalCnt?: string
    expc?: InterpretationSearchItem | InterpretationSearchItem[]
  }
  // 인증 실패 같은 오류는 Expc 없이 result·msg만 온다
  result?: string
  msg?: string
}

// 본문 조회 응답(XML). 목록과 달리 회신이 아니라 해석으로 부르고 날짜는 YYYYMMDD다
interface InterpretationBody {
  법령해석례일련번호: string
  안건명: string
  안건번호: string
  질의기관명: string
  해석기관명: string
  해석일자: string
  질의요지?: string
  회답?: string
  이유?: string
}

// "2008.01.18"과 "20080118"을 "2008-01-18"로 바꾼다. 날짜가 비어 오면 null
const toRepliedDate = (value: string | undefined): string | null => {
  const digits = (value ?? '').replace(/\D/g, '')
  return digits ? toDate(digits) : null
}

// 최근 회신부터 조회한다
export const interpretationSearchUrl = (
  params: InterpretationSearchParams,
  key: string,
): string => {
  const {keyword, searchScope, currentPage, pageSize} = params
  const query = {
    OC: key,
    target: 'expc',
    type: 'JSON',
    search: SEARCH_SCOPE_CODES[searchScope],
    query: keyword,
    display: String(pageSize),
    page: String(currentPage),
    sort: 'ddes',
  }
  return `${LAW_OPEN_DATA_SEARCH_URL}?${new URLSearchParams(query)}`
}

export const interpretationDetailUrl = (
  interpretationId: string,
  key: string,
): string => {
  const query = {OC: key, target: 'expc', type: 'XML', ID: interpretationId}
  return `${LAW_OPEN_DATA_SERVICE_URL}?${new URLSearchParams(query)}`
}

const toInterpretationSummary = (
  item: InterpretationSearchItem,
): InterpretationSummary => ({
  interpretationId: item.법령해석례일련번호,
  title: item.안건명,
  caseNo: item.안건번호,
  inquirer: item.질의기관명,
  responder: item.회신기관명,
  repliedDate: toRepliedDate(item.회신일자),
  sourceUrl: interpretationSourceUrl(item.법령해석례일련번호),
})

export const toInterpretationSearchResult = (response: unknown) => {
  assertNotHtml(response)
  const {
    Expc: search,
    result,
    msg,
  } = (response ?? {}) as InterpretationSearchResponse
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
  return {totalCount, items: toList(search.expc).map(toInterpretationSummary)}
}

export const toInterpretationDocument = (
  response: unknown,
): InterpretationDocument => {
  const body = parseOpenLawXml<InterpretationBody>(
    response,
    'ExpcService',
    '해당 법령해석례를 찾지 못했습니다. 법령해석례일련번호가 맞는지 확인하세요',
  )
  return {
    interpretationId: body.법령해석례일련번호,
    title: body.안건명,
    caseNo: body.안건번호,
    inquirer: body.질의기관명,
    responder: body.해석기관명,
    repliedDate: toRepliedDate(body.해석일자),
    question: (body.질의요지 ?? '').trim(),
    answer: (body.회답 ?? '').trim(),
    reason: (body.이유 ?? '').trim(),
    sourceUrl: interpretationSourceUrl(body.법령해석례일련번호),
  }
}
