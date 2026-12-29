import {isPlainObject, isString, mapValues} from 'lodash'

/** 본문 한 번을 받아 저장할 값. 법령과 자치법규가 같은 모양이다 */
export interface DocumentContent<T> {
  body: T
  /** 인증키를 뺀 원본 응답 */
  rawResponse: Record<string, unknown>
}

const OC_PARAMETER = /(?<=[?&;])OC=[^&"'\s<>]*(?:&(?:amp;)?)?/g

/** 응답 안의 모든 글에서 인증키를 뺀다. 상세링크의 OC 파라미터와, 다른 자리에 든 키 값 자체를 함께 뺀다 */
export const withoutAuthKey = (value: unknown, key: string): unknown => {
  if (isString(value)) {
    return value.replace(OC_PARAMETER, '').replaceAll(key, '')
  }
  if (Array.isArray(value)) {
    return value.map((item) => withoutAuthKey(item, key))
  }
  return isPlainObject(value)
    ? mapValues(value as object, (item) => withoutAuthKey(item, key))
    : value
}

/** parsed는 응답에서 꺼낸 그대로의 값이고, body는 그것을 조문으로 나누기 좋게 맞춘 값이다 */
export const toDocumentContent = <T>(
  parsed: object,
  body: T,
  key: string,
): DocumentContent<T> => ({
  body,
  rawResponse: withoutAuthKey(parsed, key) as Record<string, unknown>,
})
