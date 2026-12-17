/** api 오류 응답 본문. message는 검증 오류일 때 배열이다. */
export interface ApiErrorResponse {
  statusCode: number
  message: string | string[]
  error: string
  path: string
  timestamp: string
}
