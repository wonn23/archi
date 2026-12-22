/** 토지이음(api.eum.go.kr) 요청 주소 조립과 응답 공통 해석. XML·JSON 응답을 같은 JSON 객체로 맞춘다. */
import {EumResponseError, EumResultError} from '@/common/errors/eum.error'
import {XMLParser} from 'fast-xml-parser'
import {isPlainObject, isString, pickBy} from 'lodash'

export const EUM_BASE_URL = 'https://api.eum.go.kr/web/Rest/OP'

/** 서비스URL의 마지막 경로. 서비스마다 다르다. */
export const EUM_OPERATIONS = {
  ZONES: 'searchZone',
  LAWS: 'luLawInfo',
  LAND_USE_NAMES: 'searchLunCd',
  REGULATIONS: 'arLandUseInfo',
  NOTICES: 'arMapList',
  DEV_PERMITS: 'isDevList',
} as const

export type EumOperation = keyof typeof EUM_OPERATIONS

export type Json = Record<string, unknown>

/** 한 건만 와도 배열로 읽을 XML 태그. */
const ARRAY_TAGS = new Set([
  'ZoneCd',
  'EumLaw',
  'LunCd',
  'ActReg',
  'actRegList',
  'luInfoList',
  'QnodeCond',
  'item',
  'ArMap',
])

const parser = new XMLParser({
  parseTagValue: false, // 코드('02035' 등)의 앞자리 0이 사라지지 않도록 값을 모두 문자열로 둔다.
  isArray: (name) => ARRAY_TAGS.has(name),
})

/** 요청 URL. 연계 ID·key가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const eumUrl = (
  operation: EumOperation,
  params: Record<string, string | undefined>,
  credential: {id: string; key: string},
): string => {
  const {id, key} = credential
  const query = new URLSearchParams({id, key, ...pickBy(params, isString)})
  return `${EUM_BASE_URL}/${EUM_OPERATIONS[operation]}?${query}`
}

/** fetchJson이 돌려준 값을 JSON 객체로 맞춘다. 문자열이면 XML로 읽고, 이미 JSON이면 그대로 쓴다. */
export const toEumDocument = (raw: unknown): unknown => {
  if (!isString(raw)) return raw
  try {
    return parser.parse(raw) as unknown
  } catch {
    return null
  }
}

export const isJson = (value: unknown): value is Json => isPlainObject(value)

/** 값이 객체인 항목만 남긴 배열. 비어 있는 태그('')나 없는 값은 빈 배열. */
export const rows = (value: unknown): Json[] =>
  Array.isArray(value) ? value.filter(isJson) : []

/** 문자열·숫자를 앞뒤 공백 없는 문자열로. 없으면 ''. */
export const text = (value: unknown): string =>
  isString(value) || typeof value === 'number' ? String(value).trim() : ''

/** 숫자로 읽는다. 읽을 수 없으면 0. */
export const count = (value: unknown): number => {
  const parsed = Number(text(value))
  return Number.isFinite(parsed) ? parsed : 0
}

/** 오류 응답(ERROR_CODE)이면 토지이음이 보낸 사유와 코드를 담아 던진다. */
const assertNoError = (body: Json): void => {
  const {ERROR_CODE, ERROR_MSG} = body
  EumResultError.assert(
    !text(ERROR_CODE),
    `${text(ERROR_MSG) || '토지이음이 오류로 응답했습니다'} (${text(ERROR_CODE)})`,
  )
}

/** XML 응답의 <response>. 비어 있는 <response/>는 빈 결과로 본다. */
export const eumXmlBody = (doc: unknown): Json => {
  EumResponseError.assert(isJson(doc) && 'response' in doc)
  const {response} = doc as {response: unknown}
  const body = response === '' ? {} : response
  EumResponseError.assert(isJson(body))
  assertNoError(body)
  return body
}

/** 개발 인허가처럼 <response> 없이 최상위가 본문인 JSON 응답. */
export const eumJsonBody = (doc: unknown): Json => {
  EumResponseError.assert(isJson(doc))
  const body = isJson(doc.response) ? doc.response : doc
  assertNoError(body)
  return body
}
