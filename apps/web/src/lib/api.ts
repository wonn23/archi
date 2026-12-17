import type {ApiErrorResponse} from '@archi/types'
import axios from 'axios'

/** 오류 응답의 message를 Error 메시지로 옮긴다. 검증 오류는 메시지가 배열로 온다. */
const toError = (error: unknown): Error => {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    if (!error.response) return new Error('서버에 연결하지 못했습니다')
    const message = error.response.data?.message
    if (Array.isArray(message)) return new Error(message.join(', '))
    if (message) return new Error(message)
  }
  return error instanceof Error ? error : new Error(String(error))
}

/** api에 POST로 조회하고 응답 본문을 돌려준다. */
export const postApi = async <T>(path: string, body: unknown): Promise<T> => {
  try {
    const {data} = await axios.post<T>(path, body)
    return data
  } catch (error) {
    throw toError(error)
  }
}

/** api에 GET으로 조회하고 응답 본문을 돌려준다. params는 쿼리 문자열로 붙는다. */
export const getApi = async <T>(
  path: string,
  params?: object,
): Promise<T> => {
  try {
    const {data} = await axios.get<T>(path, {
      params,
      // 배열은 ucodeList=a&ucodeList=b처럼 반복해 보낸다(api의 Fastify가 대괄호 표기를 풀지 못함).
      paramsSerializer: {indexes: null},
    })
    return data
  } catch (error) {
    throw toError(error)
  }
}
