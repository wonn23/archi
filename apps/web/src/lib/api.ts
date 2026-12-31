import type {ApiErrorResponse} from '@archi/types'
import axios from 'axios'

/** api가 응답한 오류. code는 api의 오류 클래스 이름이라 오류마다 다르게 안내할 때 쓴다. */
export class ApiError extends Error {
  readonly code?: string
  readonly status?: number

  constructor(message: string, code?: string, status?: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/** 오류 응답의 message를 Error 메시지로 옮긴다. 검증 오류는 메시지가 배열로 온다. */
const toError = (error: unknown): Error => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) return new Error('서버에 연결하지 못했습니다')
    const {data, status} = error.response
    const {message, error: code} = data ?? {}
    const detail = Array.isArray(message) ? message.join(', ') : message
    // 프록시가 오류 본문을 보내지 않아도 영문 통신 오류 대신 재시도 방법을 안내한다.
    if (typeof detail === 'string' && detail.trim())
      return new ApiError(detail, code, status)
    return new ApiError(
      `서버가 요청을 처리하지 못했습니다. 잠시 후 다시 시도하세요. (HTTP ${status})`,
      code,
      status,
    )
  }
  return error instanceof Error ? error : new Error(String(error))
}

/** api에 PATCH로 바꿀 값을 보낸다. */
export const patchApi = async (
  path: string,
  body: object,
  headers?: Record<string, string>,
): Promise<void> => {
  try {
    await axios.patch(path, body, {headers})
  } catch (error) {
    throw toError(error)
  }
}

/** api에 POST로 보내고 응답 본문을 돌려준다. */
export const postApi = async <T>(
  path: string,
  body: object,
  timeout?: number,
): Promise<T> => {
  try {
    const {data} = await axios.post<T>(path, body, {timeout})
    return data
  } catch (error) {
    throw toError(error)
  }
}

/** api에 GET으로 조회하고 응답 본문을 돌려준다. params는 쿼리 문자열로 붙는다. */
export const getApi = async <T>(
  path: string,
  params?: object,
  headers?: Record<string, string>,
): Promise<T> => {
  try {
    const {data} = await axios.get<T>(path, {
      params,
      headers,
      // 배열은 ucodeList=a&ucodeList=b처럼 반복해 보낸다(api의 Fastify가 대괄호 표기를 풀지 못함).
      paramsSerializer: {indexes: null},
    })
    return data
  } catch (error) {
    throw toError(error)
  }
}
