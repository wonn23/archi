/**
 * 법 조문 본문을 항(①)·호(1.)·목(가.) 단위 줄로 나눈다.
 * 법제처 자치법규 본문은 항·호가 줄바꿈 없이 이어져 오므로 표지 번호로 줄을 가른다.
 * 번호는 앞 번호보다 이어서 커질 때만 표지로 보고, 개정 표시(<개정 2024.12.26.>, [본조신설 …]) 안은 건너뛴다.
 * 그래서 '1.5미터'나 '2024. 4. 15.' 같은 숫자는 호로 잘못 나뉘지 않는다.
 */

/** 줄의 깊이. 0 항(또는 항 앞의 도입 문장), 1 호, 2 목 */
export type ArticleLevel = 0 | 1 | 2

export interface ArticleLine {
  level: ArticleLevel
  text: string
}

/** 목 표지 순서. 법제처 조문은 가~하까지 쓴다. */
const MOK_ORDER = '가나다라마바사아자차카타파하'

/** 항 번호로 쓰는 동그라미 숫자(①~㊿)의 번호. 아니면 0 */
const circledNumber = (char: string): number => {
  const code = char.codePointAt(0) ?? 0
  if (code >= 0x2460 && code <= 0x2473) return code - 0x2460 + 1 // ①~⑳
  if (code >= 0x3251 && code <= 0x325f) return code - 0x3251 + 21 // ㉑~㉟
  if (code >= 0x32b1 && code <= 0x32bf) return code - 0x32b1 + 36 // ㊱~㊿
  return 0
}

/**
 * 개정 표시. 짝이 있고 안에 같은 종류의 괄호가 없으며 200자 이하일 때만 본다.
 * 그래서 '3 < 4' 같은 부등호의 '<'는 표시의 시작으로 보지 않고, 짝 없는 괄호가 뒤의 본문을 삼키지도 않는다.
 */
const ANNOTATION = /^(?:<[^<>]{1,200}>|\[[^[\]]{1,200}\])/
const ITEM_PATTERN = /^(\d+)(?:의(\d+))?\.\s/
const MOK_PATTERN = /^([가-하])\.\s/

/** 지금까지 본 마지막 표지 번호. 표지는 이 번호를 이어서 커질 때만 인정한다. */
interface Counters {
  paragraph: number
  item: number
  /** MOK_ORDER에서 마지막으로 본 위치. 아직 없으면 -1 */
  mok: number
}

/**
 * source[at]에서 새 줄이 시작되면 그 줄의 깊이를 돌려주고 번호를 갱신한다. 표지가 아니면 null.
 * 항이 바뀌면 호·목 번호를, 호가 바뀌면 목 번호를 처음부터 다시 센다.
 */
const markerAt = (
  source: string,
  at: number,
  counters: Counters,
): ArticleLevel | null => {
  const paragraph = circledNumber(source[at])
  if (paragraph > counters.paragraph) {
    Object.assign(counters, {paragraph, item: 0, mok: -1})
    return 0
  }

  // 호·목 번호는 앞 글자가 숫자가 아니어야 한다('12.'의 '2.'를 호로 보지 않는다).
  const previous = source[at - 1] ?? ''
  if (/\d/.test(previous)) return null
  const rest = source.slice(at, at + 12)

  const item = ITEM_PATTERN.exec(rest)
  if (item) {
    const number = Number(item[1])
    // 1호의2처럼 가지번호가 있으면 본호와 같은 번호를 이어 쓴다.
    const isNext = item[2]
      ? number === counters.item
      : number === counters.item + 1
    if (isNext) {
      Object.assign(counters, {item: number, mok: -1})
      return 1
    }
  }

  // 목은 문장 끝('…한다. ')의 '다.'와 구별하려고 한글 바로 뒤에 붙은 경우는 표지로 보지 않는다.
  const mok =
    counters.item > 0 && !/[가-힣]/.test(previous)
      ? MOK_PATTERN.exec(rest)
      : null
  if (mok && MOK_ORDER.indexOf(mok[1]) === counters.mok + 1) {
    counters.mok += 1
    return 2
  }
  return null
}

const splitProvisionText = (text: string): ArticleLine[] => {
  // 이미 줄바꿈이 있는 본문(법령 본문)도 같은 규칙으로 다시 나누려고 공백을 하나로 접는다.
  const source = text.replace(/\s*\n\s*/g, ' ').trim()
  const lines: ArticleLine[] = []
  const counters: Counters = {paragraph: 0, item: 0, mok: -1}
  let start = 0
  let level: ArticleLevel = 0

  const closeLine = (end: number) => {
    const line = source.slice(start, end).trim()
    if (line) lines.push({level, text: line})
  }

  for (let i = 0; i < source.length; i++) {
    if (source[i] === '<' || source[i] === '[') {
      const annotation = ANNOTATION.exec(source.slice(i, i + 202))
      // 개정 표시 안에서는 표지를 찾지 않는다.
      if (annotation) {
        i += annotation[0].length - 1
        continue
      }
    }
    const next = markerAt(source, i, counters)
    if (next !== null) {
      closeLine(i)
      start = i
      level = next
    }
  }
  closeLine(source.length)
  return lines
}

/** 별표가 시작하는 줄. 예: '[별표 4] <개정 2025. 5. 19.>', '■ 건축법 시행령 [별표 2]' */
const TABLE_HEADING = /^(?:■[^\n]*)?[[【]\s*별표/m

/** 별표의 줄 깊이. 제목과 호는 0, 목과 대상 칸(▪)은 1, 그 아래 기준은 2 */
const tableLevel = (line: string): ArticleLevel => {
  if (/^(?:\d+\. |[[【■]|비고)/.test(line)) return 0
  return /^(?:[가-하]\. |▪|\d+\) )/.test(line) ? 1 : 2
}

/** 별표는 표의 칸마다 줄이 나뉘어 있어, 번호로 다시 나누지 않고 원래 줄을 그대로 쓴다. */
const splitTableText = (text: string): ArticleLine[] =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => ({level: tableLevel(line), text: line}))

/** 본문을 항·호·목 줄로 나눈다. 표지가 하나도 없으면 한 줄로 돌려준다. 뒤에 별표가 붙어 있으면 별표는 원래 줄대로 둔다. */
export const splitArticleText = (text: string): ArticleLine[] => {
  const tableStart = text.search(TABLE_HEADING)
  return tableStart === -1
    ? splitProvisionText(text)
    : [
        ...splitProvisionText(text.slice(0, tableStart)),
        ...splitTableText(text.slice(tableStart)),
      ]
}
