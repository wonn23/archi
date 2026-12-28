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
  // 속성은 별표 본문 화면을 여는 별표키만 태그 값처럼 읽는다. 법령 본문(JSON)에는 같은 이름의 값으로 온다
  ignoreAttributes: (name) => name !== '별표키',
  attributeNamePrefix: '',
})

interface OpenLawXml {
  // 인증 실패 같은 오류
  Response?: {result?: string; msg?: string}
  // 번호가 맞지 않으면 "일치하는 …가 없습니다"라는 글만 온다
  Law?: string
  [root: string]: unknown
}

// 검색어의 숫자가 공포번호·발령번호에 들어 있으면 법제처가 268<strong class="tbl_tx_type">5</strong>처럼 강조해서 준다
const HIGHLIGHT_TAG = /<\/?strong\b[^>]*>/g

/**
 * 자치법규·행정규칙 목록 조회 XML을 JSON 응답과 같은 모양으로 바꾼다.
 * JSON으로 받으면 강조된 번호가 {content: '268', strong: {content: '5'}}로 나뉘어 와서 원래 순서를 알 수 없다.
 * XML이 아닌 응답(HTML 오류 페이지 등)은 그대로 돌려줘 부르는 쪽이 오류로 판단하게 한다.
 */
export const parseOpenLawList = (response: unknown): unknown => {
  const isXml = isString(response) && response.trimStart().startsWith('<?xml')
  if (!isXml) return response
  const {Response: error, ...body} = parser.parse(
    response.replace(HIGHLIGHT_TAG, ''),
  ) as OpenLawXml
  // 인증 실패는 JSON에서 result·msg만 온다
  return error ?? body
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
