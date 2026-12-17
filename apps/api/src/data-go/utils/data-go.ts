/** 공공데이터포털(apis.data.go.kr) XML 응답의 디코딩·파싱과 공통 오류 검사. */
import {
  DataGoResponseError,
  DataGoResultError,
} from '@/common/errors/data-go.error'
import {XMLParser} from 'fast-xml-parser'

export const DATA_GO_BASE_URL = 'https://apis.data.go.kr/1613000'

/** 데이터 없음(NODATA_ERROR). 오류가 아니라 빈 결과로 본다. */
const NO_DATA = '3'

/** 한 건만 와도 배열로 읽을 태그의 경로. */
const ARRAY_PATHS = new Set([
  'response.body.items.item',
  'response.body.items.item.actRegList',
  'response.body.items.item.actRegList.QNODE_CONDS',
  'response.body.items.item.actRegList.QNODE_CONDS.RNUM',
  'response.body.items.item.actRegList.luInfoList',
  'response.body.items.QnodeCond',
])

const parser = new XMLParser({
  parseTagValue: false, // 코드('03651' 등)의 앞자리 0이 사라지지 않도록 값을 모두 문자열로 둔다.
  isArray: (_name, jpath) => ARRAY_PATHS.has(String(jpath)),
})

interface DataGoDocument {
  /** 인증키 오류 등 포털 게이트웨이가 막은 요청. */
  OpenAPI_ServiceResponse?: {
    cmmMsgHeader?: {errMsg?: string; returnAuthMsg?: string}
  }
  response?: {
    /** 필수 파라미터 누락 등 서비스 오류. header·body 없이 온다. */
    ERROR_CODE?: string
    ERROR_MSG?: string
    header?: {resultCode?: string; resultMsg?: string}
    /** 결과가 없으면 items가 빈 문자열로 온다. */
    body?: {items?: unknown} | ''
  }
}

/**
 * 응답 본문을 문자열로 바꾼다. 데이터는 EUC-KR로, 게이트웨이 오류는 UTF-8로 오므로
 * Content-Type의 charset을 따르고, 없거나 모르는 charset이면 UTF-8로 읽는다.
 */
export const decodeBody = (
  bytes: ArrayBuffer,
  contentType: string | null,
): string => {
  const charset = contentType?.match(/charset=([^;\s]+)/i)?.[1] ?? 'utf-8'
  try {
    return new TextDecoder(charset).decode(bytes)
  } catch {
    return new TextDecoder().decode(bytes)
  }
}

export const parseXml = (text: string): unknown => {
  try {
    return parser.parse(text)
  } catch {
    return null
  }
}

/** 포털 게이트웨이 오류(인증키 미등록 등)면 포털이 보낸 사유와 코드를 담아 던진다. HTTP 403과 함께 온다. */
export const assertNoGatewayError = (doc: unknown): void => {
  const header = (doc as DataGoDocument | null)?.OpenAPI_ServiceResponse
    ?.cmmMsgHeader
  DataGoResultError.assert(
    !header,
    () =>
      `${header?.returnAuthMsg || '공공데이터포털이 오류로 응답했습니다'} (${header?.errMsg || 'UNKNOWN_ERROR'})`,
  )
}

/**
 * 정상 응답의 body.items. 데이터 없음이면 undefined.
 * 서비스 오류면 포털이 보낸 메시지와 코드를 담아 던진다.
 */
export const dataGoItems = <T>(doc: unknown): T | undefined => {
  const response = (doc as DataGoDocument | null)?.response
  DataGoResponseError.assert(response)
  DataGoResultError.assert(
    !response.ERROR_CODE,
    `${response.ERROR_MSG || '공공데이터포털이 오류로 응답했습니다'} (${response.ERROR_CODE})`,
  )
  const {resultCode, resultMsg} = response.header ?? {}
  if (resultCode === NO_DATA) return undefined
  DataGoResultError.assert(
    resultCode === '0',
    `${resultMsg || '공공데이터포털이 오류로 응답했습니다'} (${resultCode || 'UNKNOWN_ERROR'})`,
  )
  const items = response.body ? response.body.items : undefined
  return (items || undefined) as T | undefined
}
