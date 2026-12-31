import {uniq} from 'lodash'

// 단어 검색에 쓸 낱말을 만든다. 저장하는 글과 질문이 같은 방식으로 나뉘어야 서로 맞는다.
// 한글은 띄어쓰기가 제각각이고 조사가 붙으므로 두 글자씩 겹쳐 자른다. '방화셔터' → '방화', '화셔', '셔터'

const WORD = /[가-힣]+|[0-9]+|[A-Za-z]+/g
const HANGUL = /[가-힣]/
// 첫 줄은 법 이름과 조문 제목이다. 본문보다 무엇에 관한 조각인지를 잘 나타내므로 여러 번 센다
const HEADING_WEIGHT = 3

const PARTICLE =
  /(?:에서는|에서|으로|까지|이나|에는|의|은|는|이|가|을|를|에|로|도|과|와)$/
// 어느 조문에나 있거나 묻는 말일 뿐이라 찾는 데 도움이 되지 않는 말
const COMMON_WORD =
  /^(?:얼마|무엇|어떤|어떻게|누구|하나|있|없|수|몇|인가요|하나요|건물|방법|내용|알려|지을|짓|못|해야|되나요|건축물|때|것)/

const SENTENCE = /[?？]|나요|까요|인가|하는|려면/
const MAX_KEYWORD_COUNT = 3

const toPairs = (word: string): string[] => {
  const isSplittable = HANGUL.test(word) && word.length > 1
  if (!isSplittable) return [word.toLowerCase()]
  return Array.from({length: word.length - 1}, (_, index) =>
    word.slice(index, index + 2),
  )
}

/** 조각의 글에서 저장할 낱말. 몇 번 나왔는지로 순위를 매기므로 겹치는 것도 그대로 둔다 */
export const toChunkWords = (content: string): string[] => {
  const [heading = '', ...body] = content.split('\n')
  const headings = Array.from({length: HEADING_WEIGHT}, () => heading)
  return ([...headings, ...body].join('\n').match(WORD) ?? []).flatMap(toPairs)
}

// 조사와 묻는 말을 뺀 질문의 말
const toTerms = (question: string): string[] =>
  uniq(
    (question.match(WORD) ?? [])
      .map((word) => (word.length > 2 ? word.replace(PARTICLE, '') : word))
      .filter((word) => {
        const isSingleHangul = HANGUL.test(word) && word.length === 1
        return !isSingleHangul && !COMMON_WORD.test(word)
      }),
  )

/** 질문에서 찾을 낱말. 남는 말이 없으면 빈 배열 */
export const toQuestionWords = (question: string): string[] =>
  uniq(toTerms(question).flatMap(toPairs))

/** 질문의 한글 말마다의 낱말. 한 말이 통째로 든 조각인지는 낱말이 모두 있는지로 본다 */
export const toQuestionTerms = (question: string): string[][] =>
  toTerms(question)
    .filter((term) => HANGUL.test(term))
    .map(toPairs)

/** 조각에 그 말의 낱말이 모두 있는지 */
export const hasTerm = (content: string, term: readonly string[]): boolean => {
  const words = new Set(toChunkWords(content))
  return term.every((word) => words.has(word))
}

/** '김천시 농막'처럼 문장이 아니라 단어만 적은 질문인지 */
export const isKeywordOnly = (question: string): boolean => {
  const isSentence = SENTENCE.test(question)
  const isShort = question.trim().split(/\s+/).length <= MAX_KEYWORD_COUNT
  return isShort && !isSentence
}
