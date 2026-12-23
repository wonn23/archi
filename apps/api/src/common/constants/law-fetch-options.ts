import type {FetchJsonOptions} from '@/common/http/fetch-json'

/**
 * 법제처 목록·본문 호출에 쓰는 제한 시간과 재시도.
 * 정상일 때 1초 안에 응답하지만 가끔 응답이 없거나 404를 주므로, 짧게 끊고 최대 3회 다시 시도한다.
 */
export const LAW_FETCH_OPTIONS: FetchJsonOptions = {
  timeoutMs: 3_000,
  retries: 3,
}
