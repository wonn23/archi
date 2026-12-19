import {isString} from 'lodash'
import {LawResponseError, LawResultError} from '@/common/errors/law.error'

// 법제처 응답(법령·자치법규 공통)을 엔티티 값으로 바꾸는 도구

// "20270617"을 date 컬럼 값 "2027-06-17"로 바꾼다
export const toDate = (value: string) => {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(value)
  LawResponseError.assert(match, undefined, {field: 'date'})
  return `${match[1]}-${match[2]}-${match[3]}`
}

export const emptyToNull = (value: string) => value.trim() || null

// 응답의 상세링크에서 인증키(OC)를 빼고 HTML 엔티티(&amp;)를 푼다
export const toDetailPath = (link: string) => {
  const url = new URL(link.replaceAll('&amp;', '&'), 'https://www.law.go.kr')
  url.searchParams.delete('OC')
  return `${url.pathname}${url.search}`
}

/**
 * 법제처는 미신청 접근 같은 오류를 status 200의 HTML 페이지로 보낸다.
 * 응답이 문자열이면 페이지의 제목(h2)이나 본문 앞부분을 오류 메시지로 던진다. hint가 있으면 메시지 뒤에 붙인다.
 */
export const assertNotHtml = (response: unknown, hint?: string): void => {
  if (!isString(response)) return
  const title = /<h2[^>]*>([^<]+)<\/h2>/.exec(response)?.[1]
  const plain = response
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const message = (title ?? plain.slice(0, 200)).trim()
  throw new LawResultError(hint ? `${message} ${hint}` : message)
}
