import {createHash} from 'node:crypto'

// 연도가 든 꺾쇠·대괄호 표시(<개정 2022.8.18.>, [전문개정 2012.4.10]). 조례마다 〈〉, ＜＞, 〔〕, ［］로도 쓴다.
// 연도처럼 보이는 숫자가 든 <img> 태그는 원문이므로 남긴다
const YEAR = String.raw`(?<!\d)(?:19|20)\d{2}(?!\d)`
const ANGLE_MARK = String.raw`[<〈＜](?!\/?img\b)[^<>〈〉＜＞]*${YEAR}[^<>〈〉＜＞]*[>〉＞]`
const SQUARE_MARK = String.raw`[[〔［][^[\]〔〕［］]*${YEAR}[^[\]〔〕［］]*[\]〕］]`
const REVISION_MARK = `(?:${ANGLE_MARK}|${SQUARE_MARK})`
// "<개정 2013.4.10>, <개정 2016.12.29.>"처럼 이어진 표시는 사이의 쉼표까지 함께 뺀다
const REVISION_MARKS = new RegExp(
  `${REVISION_MARK}(?:\\s*,\\s*${REVISION_MARK})*`,
  'g',
)

/** 비교용으로 정리한 글. 개정 표시와 모든 공백을 뺀다. */
export const toComparableText = (text: string): string =>
  text.replace(REVISION_MARKS, '').replace(/\s+/g, '')

/** 개정 표시와 띄어쓰기만 다른 글은 같은 값이 된다. */
export const toContentHash = (text: string): string =>
  createHash('sha256').update(toComparableText(text)).digest('hex')
