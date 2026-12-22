import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {XMLParser} from 'fast-xml-parser'
import {isPlainObject, isString} from 'lodash'

// 자치법규·법령해석례 본문은 JSON으로 받으면 줄바꿈이 사라져 항·호를 나눌 수 없으므로 XML로 받는다

const parser = new XMLParser({
  parseTagValue: false, // 조문번호('000200' 등)의 앞자리 0이 사라지지 않도록 값을 모두 문자열로 둔다.
})

interface OpenLawXml {
  // 인증 실패 같은 오류
  Response?: {result?: string; msg?: string}
  // 번호가 맞지 않으면 "일치하는 …가 없습니다"라는 글만 온다
  Law?: string
  [root: string]: unknown
}

/** 본문 조회 XML에서 root 태그의 내용을 꺼낸다. fetchJson은 JSON이 아닌 본문을 원문 문자열로 돌려준다. */
export const parseOpenLawXml = <T extends object>(
  response: unknown,
  root: string,
  notFoundMessage: string,
): T => {
  LawResponseError.assert(isString(response))
  const {
    Response: error,
    Law: message,
    [root]: body,
  } = parser.parse(response) as OpenLawXml
  LawResultError.assert(!error, `${error?.result} ${error?.msg ?? ''}`.trim())
  LawNotFoundError.assert(message === undefined, notFoundMessage)
  LawResponseError.assert(isPlainObject(body), undefined, {field: root})
  return body as T
}
