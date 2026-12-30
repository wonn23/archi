import {failureKind} from '@/common/http/fetch-json'

/**
 * 오류를 DB와 로그에 남길 짧은 글로 바꾼다. 예: LawConnectionError(TimeoutError), SlackResponseError(404, no_service)
 * 원본 예외의 message에는 인증키나 웹훅 주소가 든 URL이 있을 수 있어 분류만 적는다.
 */
export const toErrorReason = (error: unknown): string => {
  const {reason: name, code} = failureKind(error)
  const {
    status,
    reason,
    code: ownCode,
  } = (error ?? {}) as Record<string, unknown>
  const details = [status, reason, ownCode, code].filter(
    (value) => typeof value === 'number' || typeof value === 'string',
  )
  return `${name ?? '알 수 없는 오류'}${details.length > 0 ? `(${details.join(', ')})` : ''}`
}

/**
 * 사람이 읽을 실패 이유. 우리가 적은 한국어 안내(못 찾음, 응답 이상, 별표 파싱 실패)는 그대로 보이고 나머지는 분류만 적는다.
 * 연결 오류의 message에는 인증키가 든 주소가 있을 수 있다
 */
export const toFailureReason = (error: unknown): string => {
  const isExplained =
    error instanceof Error &&
    /NotFound|LawResponse|AnnexParse/.test(error.constructor.name) &&
    error.message !== ''
  return isExplained ? error.message : toErrorReason(error)
}
