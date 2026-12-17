import type {BaseErrorConstructor} from 'fejl'
import {isString, pickBy} from 'lodash'

/** 연결 실패를 나타내는 fejl 오류 클래스(예: JusoConnectionError). */
type ConnectionError = Pick<BaseErrorConstructor<object>, 'assert'>

/** 이 시간 안에 응답이 없으면 연결 실패로 본다. */
const TIMEOUT_MS = 10_000

/**
 * 외부 API를 호출해 JSON 본문을 돌려준다. 외부 호출의 원본 예외를 잡는 곳은 프로젝트에서 여기뿐이다.
 * 본문이 JSON이 아니면 null을 돌려주므로, 호출하는 쪽이 응답 형식 오류로 판단한다.
 */
export const fetchJson = async (
  url: string,
  Connection: ConnectionError,
): Promise<unknown> => {
  let response: Response | undefined
  try {
    response = await fetch(url, {signal: AbortSignal.timeout(TIMEOUT_MS)})
  } catch (error) {
    Connection.assert(false, undefined, failureKind(error))
  }
  Connection.assert(response?.ok, undefined, {status: response?.status})
  return response.json().catch(() => null)
}

/**
 * 실패 원인의 분류만 뽑는다(TimeoutError, ECONNREFUSED 등).
 * 원본 예외의 message·cause에는 인증키가 든 URL이 담길 수 있어 통째로 붙이지 않는다.
 */
const failureKind = (error: unknown): {reason?: string; code?: string} => {
  const {name, cause} = (error ?? {}) as {
    name?: unknown
    cause?: {code?: unknown}
  }
  return pickBy({reason: name, code: cause?.code}, isString)
}
