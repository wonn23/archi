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
