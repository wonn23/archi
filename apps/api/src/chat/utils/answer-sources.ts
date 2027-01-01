import type {ChatSource} from '@archi/types'
import type {FoundChunk} from '@/law/law-chunk.service'
import {groupBy, sortBy, uniq, uniqBy} from 'lodash'

/** 조각과 앞뒤로 이어진 조각 */
export type SourceChunk = Pick<
  FoundChunk,
  'lawName' | 'path' | 'title' | 'seq' | 'content' | 'sourceUrl'
>

// 조각의 첫 줄은 법 이름과 조문 제목이라, 이어 붙일 때는 처음 한 번만 둔다
const withoutHeading = (content: string): string =>
  content.slice(content.indexOf('\n') + 1)

/** 같은 조문의 조각을 순서대로 이어 붙여 근거 하나로 만들고, 먼저 찾은 조문부터 번호를 붙인다. */
export const toSources = (chunks: SourceChunk[]): ChatSource[] => {
  const groups = groupBy(chunks, ({sourceUrl, path}) => `${sourceUrl} ${path}`)
  return Object.values(groups).map((group, index) => {
    const ordered = sortBy(uniqBy(group, 'seq'), 'seq')
    const {lawName, path, title, sourceUrl} = ordered[0]!
    const content = ordered
      .map(({content: text, seq}, order) => {
        if (order === 0) return text
        const isNext = ordered[order - 1]!.seq + 1 === seq
        return `${isNext ? '' : '(중간 생략)\n'}${withoutHeading(text)}`
      })
      .join('\n')
    return {number: index + 1, lawName, path, title, content, sourceUrl}
  })
}

// 모델이 [14-⑨-1]처럼 항·호를 붙여 적으면 앞의 번호만 읽는다. [2026-12-31] 같은 날짜는 번호로 보지 않게 세 자리까지만 본다
const CITED_NUMBER = String.raw`(?:\d{1,3}(?:\s*[-‑–]\s*[^\s,[\]【】‑–-]+)+|\d+)`
// 모델이 [6 제2항]처럼 항 번호를 함께 적거나 【6】처럼 적기도 한다
const CITATION = new RegExp(
  String.raw`[[【](${CITED_NUMBER}(?:\s*,\s*${CITED_NUMBER})*)(\s+제[^[\]【】]*)?[\]】]`,
  'g',
)
const REFERENCE = /제\s*\d+\s*조(?:\s*의\s*\d+)?|별표\s*\d+(?:\s*의\s*\d+)?/g

const withoutSpaces = (text: string): string => text.replace(/\s+/g, '')

const referencesIn = (text: string): string[] =>
  uniq((text.match(REFERENCE) ?? []).map(withoutSpaces))

/**
 * 답변에 적힌 [번호]를 근거로 바꾼다. 보내지 않은 번호는 답변에서 지운다.
 * 답변의 조·별표 번호가 보낸 자료에 한 번도 나오지 않으면 따로 알린다.
 */
export const readAnswer = (text: string, sources: ChatSource[]) => {
  const known = new Set(sources.map(({number}) => number))
  const cited = new Set<number>()
  const answer = text.replace(CITATION, (_, list: string, place = '') => {
    const marks = list
      .split(',')
      .map((mark) => Number.parseInt(mark, 10))
      .filter((number) => known.has(number))
      .map((number) => {
        cited.add(number)
        return `[${number}]`
      })
      .join('')
    return `${place.trim()}${marks}`
  })
  const sent = new Set(
    sources.flatMap(({path, content}) => referencesIn(`${path}\n${content}`)),
  )
  return {
    answer,
    sources: sources.filter(({number}) => cited.has(number)),
    unverifiedReferences: referencesIn(answer).filter(
      (reference) => !sent.has(reference),
    ),
  }
}
