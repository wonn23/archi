import type {BaseErrorConstructor} from 'fejl'

/** 연결 실패를 나타내는 fejl 오류 클래스(예: JusoConnectionError). */
type ConnectionError = Pick<BaseErrorConstructor<object>, 'assert'>

/**
 * 외부 API를 호출해 JSON 본문을 돌려준다. 외부 호출의 원본 예외를 잡는 곳은 프로젝트에서 여기뿐이다.
 * 본문이 JSON이 아니면 null을 돌려주므로, 호출하는 쪽이 응답 형식 오류로 판단한다.
 */
export async function fetchJson(
  url: string,
  Connection: ConnectionError,
): Promise<unknown> {
  // 원본 예외에는 인증키가 든 URL이 담길 수 있어 버리고 HTTP 상태만 오류에 붙인다.
  const response = await fetch(url).catch(() => null)
  Connection.assert(response?.ok, undefined, {status: response?.status})
  return response.json().catch(() => null)
}
