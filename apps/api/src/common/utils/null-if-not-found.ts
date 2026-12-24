import {NotFound} from 'fejl'

/** 찾는 기록이 없으면 null. 연결 오류 등 다른 오류는 그대로 던진다. */
export const nullIfNotFound = (error: unknown): null => {
  if (error instanceof NotFound) return null
  throw error
}
