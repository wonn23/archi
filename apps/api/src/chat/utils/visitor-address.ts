import type {IncomingHttpHeaders} from 'node:http'

export interface VisitorRequest {
  headers: IncomingHttpHeaders
  ip: string
}

const firstOf = (value: string | string[] | undefined): string | undefined =>
  [value].flat()[0]?.split(',')[0]?.trim() || undefined

/**
 * 질문한 사람의 IP. 운영 화면은 Vercel을, api는 nginx를 거치므로 둘이 붙인 헤더를 차례로 본다.
 * api 주소로 바로 부르면 헤더를 꾸밀 수 있어, 이 값으로 세는 한도만으로는 막지 못한다. 전체 한도와 함께 쓴다.
 */
export const toVisitorAddress = (request: VisitorRequest): string => {
  const {headers, ip} = request
  return (
    firstOf(headers['x-vercel-forwarded-for']) ??
    firstOf(headers['x-real-ip']) ??
    ip
  )
}
