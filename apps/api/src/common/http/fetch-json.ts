import type {BaseErrorConstructor} from 'fejl'
import {attempt, isError, isString, pickBy} from 'lodash'
import {setTimeout} from 'node:timers/promises'

/** 연결 실패를 나타내는 fejl 오류 클래스(예: JusoConnectionError). */
type ConnectionError = BaseErrorConstructor<object>

/** 이 시간 안에 응답이 없으면 연결 실패로 본다. */
const TIMEOUT_MS = 10_000

/** 다시 시도하기 전에 쉬는 시간 */
const RETRY_DELAY_MS = 300

export interface FetchJsonOptions {
  /** 한 번 시도할 때 기다리는 시간. 기본 10초 */
  timeoutMs?: number
  /** 실패했을 때 다시 시도하는 최대 횟수(첫 시도는 세지 않는다). 기본 0 */
  retries?: number
}

/**
 * 응답 헤더의 charset으로 본문을 읽는다. response.text()는 항상 UTF-8로 읽어
 * EUC-KR로 응답하는 토지이음의 한글이 깨진다. charset이 없거나 모르는 이름이면 UTF-8로 읽는다.
 */
const decodeResponseBody = async (response: Response): Promise<string> => {
  const contentType = response.headers.get('content-type') ?? ''
  const charset = /charset="?([^\s;"]+)/i.exec(contentType)?.[1]
  const body = await response.arrayBuffer()
  const decoder = attempt(() => new TextDecoder(charset))
  return (isError(decoder) ? new TextDecoder() : decoder).decode(body)
}

/** 다시 시도하면 풀릴 수 있는 실패인지. 응답이 없거나 끊긴 경우와, 법제처가 불안정할 때 잠깐 주는 404·5xx 등이다. */
const isRetryable = (error: unknown): boolean => {
  const {status, reason} = error as {status?: number; reason?: string}
  if (status === undefined || reason !== undefined) return true
  return [404, 408, 429].includes(status) || status >= 500
}

/** 한 번 호출해 본문을 읽는다. 제한 시간은 본문을 읽는 동안에도 적용된다. */
const requestOnce = async <T>(
  url: string,
  Connection: ConnectionError,
  timeoutMs: number,
  read: (response: Response) => Promise<T>,
): Promise<T> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
  }).catch((error) => {
    throw new Connection(undefined, failureKind(error))
  })
  const {ok, status} = response
  Connection.assert(ok, undefined, {status})
  return read(response).catch((error) => {
    throw new Connection(undefined, {status, ...failureKind(error)})
  })
}

const request = async <T>(
  url: string,
  Connection: ConnectionError,
  options: FetchJsonOptions,
  read: (response: Response) => Promise<T>,
): Promise<T> => {
  const {timeoutMs = TIMEOUT_MS, retries = 0} = options
  return requestOnce(url, Connection, timeoutMs, read).catch(async (error) => {
    if (retries === 0 || !isRetryable(error)) throw error
    await setTimeout(RETRY_DELAY_MS)
    return request(url, Connection, {timeoutMs, retries: retries - 1}, read)
  })
}

/**
 * 외부 API를 호출해 JSON 본문을 돌려준다. 외부 호출의 원본 예외를 잡는 곳은 프로젝트에서 이 파일뿐이다.
 * 본문이 JSON이 아니면(status 200인 HTML 오류 페이지 등) 원문 문자열을 돌려주므로,
 * 호출하는 쪽이 응답 형식 오류로 판단하거나 원문에서 오류 내용을 뽑는다.
 */
export const fetchJson = async (
  url: string,
  Connection: ConnectionError,
  options: FetchJsonOptions = {},
): Promise<unknown> => {
  // 응답 오류를 HTML로 돌려주는 경우가 있어 문자열로 먼저 받는다
  const text = await request(url, Connection, options, decodeResponseBody)
  const parsed = attempt(() => JSON.parse(text) as unknown)
  return isError(parsed) ? text : parsed
}

/** 파일을 내려받는다. 파일 이름은 응답 헤더(Content-Disposition)에 있다. */
export const fetchFile = (
  url: string,
  Connection: ConnectionError,
  options: FetchJsonOptions = {},
): Promise<{bytes: Buffer; disposition: string}> =>
  request(url, Connection, options, async (response) => ({
    bytes: Buffer.from(await response.arrayBuffer()),
    disposition: response.headers.get('content-disposition') ?? '',
  }))

/**
 * 실패 원인의 분류만 뽑는다(TimeoutError, ECONNREFUSED 등).
 * 원본 예외의 message·cause에는 인증키가 든 URL이 담길 수 있어 통째로 붙이지 않는다.
 */
export const failureKind = (
  error: unknown,
): {reason?: string; code?: string} => {
  const {name, cause} = (error ?? {}) as {
    name?: unknown
    cause?: {code?: unknown}
  }
  return pickBy({reason: name, code: cause?.code}, isString)
}
