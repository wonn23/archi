import axios from 'axios'

/** api 오류 응답 본문. fejl 필터와 Nest 검증 오류가 이 모양으로 보낸다. */
interface ApiErrorBody {
  message?: string | string[]
}

/** 오류 응답의 message를 Error 메시지로 옮긴다. 검증 오류는 메시지가 배열로 온다. */
function toError(error: unknown): Error {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const message = error.response?.data?.message
    if (Array.isArray(message)) return new Error(message.join(', '))
    if (message) return new Error(message)
  }
  return error instanceof Error ? error : new Error(String(error))
}

/** api에 POST로 조회하고 응답 본문을 돌려준다. */
export async function postApi<T>(path: string, body: unknown): Promise<T> {
  try {
    const {data} = await axios.post<T>(path, body)
    return data
  } catch (error) {
    throw toError(error)
  }
}
