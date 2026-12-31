import {createHash} from 'node:crypto'

// 개정 표시(<개정 2022.8.18.>, [전문개정 2012.4.10]). 조례마다 〈〉, ＜＞, 〔〕, ［］, ()로도 쓴다. 꺾쇠는 연도가 들어 있으면 뺀다.
// 연도처럼 보이는 숫자가 든 <img> 태그는 원문이므로 남긴다
const YEAR = String.raw`(?<!\d)(?:19|20)\d{2}(?!\d)`
const ANGLE_MARK = String.raw`[<〈＜](?!\/?img\b)[^<>〈〉＜＞]*${YEAR}[^<>〈〉＜＞]*[>〉＞]`
// 대괄호와 소괄호는 원문의 단서에도 쓰므로, 개정을 뜻하는 말과 날짜가 있고 그 밖의 말이 하나도 없는 것만 뺀다.
// "(개정 2009.4.27)", "[종전 제3조는 제4조로 이동 2015.1.2]"는 빼고 "(2003년 1월 1일 법률 제6655호로 개정되기 전의 것)"은 남긴다
const REVISION_VERB = String.raw`개\s*정|신\s*설|삭\s*제|이\s*동|변\s*경`
const REVISION_WORD = String.raw`${REVISION_VERB}|시행|조문|본문|전문|전부|전면|전체|일부|단서|후단|내용|번호|별표|조례|종전|같은|에서|으로|로|및|각|본|의|는|은|제|목|조|항|호|년|월|일`
const DATE = String.raw`${YEAR}\s*[.년ㆍ·-]\s*\d`
const strictMark = (open: string, close: string, verb: string) => {
  const inner = String.raw`[^${open}${close}]*`
  return String.raw`[${open}](?=${inner}(?:${verb}))(?=${inner}${DATE})(?:${REVISION_WORD}|[\d\s.,:~ㆍ·()<>[\]-])+?[${close}]`
}
const SQUARE_MARK = strictMark(
  String.raw`\[〔［`,
  String.raw`\]〕］`,
  `${REVISION_VERB}|시행`,
)
const ROUND_MARK = strictMark('(（', ')）', REVISION_VERB)
const REVISION_MARK = `(?:${ANGLE_MARK}|${SQUARE_MARK}|${ROUND_MARK})`
// "<개정 2013.4.10>, <개정 2016.12.29.>"처럼 이어진 표시는 사이의 쉼표까지 함께 뺀다
const REVISION_MARKS = new RegExp(
  `${REVISION_MARK}(?:\\s*,\\s*${REVISION_MARK})*`,
  'g',
)

/** <개정 2022.8.18.> 같은 개정 표시를 뺀 글 */
export const removeRevisionMarks = (text: string): string =>
  text.replace(REVISION_MARKS, '')

/** 비교용으로 정리한 글. 개정 표시와 모든 공백을 뺀다. */
export const toComparableText = (text: string): string =>
  removeRevisionMarks(text).replace(/\s+/g, '')

/** 개정 표시와 띄어쓰기만 다른 글은 같은 값이 된다. */
export const toContentHash = (text: string): string =>
  createHash('sha256').update(toComparableText(text)).digest('hex')
