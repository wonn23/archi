import {uniq} from 'lodash'

/** 질문에 적힌 조문 번호가 가리키는 자리 */
export interface ProvisionReference<T> {
  law: T
  /** 저장한 자리의 표기. 별표는 '별표 1의2'와 '별표 1-2'처럼 조례마다 달라 둘 다 담는다 */
  paths: string[]
}

/** 질문에서 찾을 법. abbreviation은 법제처가 정한 약칭이다 */
export interface ReferenceLaw {
  name: string
  abbreviation: string | null
}

// 제119조, 119조, 제80조의2, 별표 1, 별표 1의2, 별표 1-2. "5조원" 같은 금액은 뺀다
const REFERENCE =
  /별표\s*(\d+)(?:\s*(?:의|-)\s*(\d+))?|(?<![\d,.])(?:제\s*)?(\d+)\s*조(?!\s*원)(?:\s*의\s*(\d+))?/g
// 앞 번호에 딸린 항·호·목과 "제61조와 제80조"의 이어 주는 말
const FOLLOWING =
  /^\s*(?:제\s*\d+\s*[항호](?:\s*의\s*\d+)?\s*|[가-하]목\s*)*(?:와|과|및|또는|이나|나|하고)?[\s,ㆍ·]*/
const LAW_WORD = /(?:법|법률|시행령|시행규칙|조례|규칙|규정|고시|기준)$/

/** 법과, 질문에서 그 법을 부를 수 있는 이름들 */
interface NamedLaw<T> {
  law: T
  names: string[]
}

const compact = (text: string): string => text.replace(/[\sㆍ·「」]/g, '')

// 띄어쓰기가 달라도 찾되, "녹색건축법"에서 "건축법"을 찾지 않게 낱말의 처음부터 맞춘다
const findEnd = (text: string, name: string): number => {
  const pattern = [...compact(name)].join('[\\sㆍ·]*')
  const matches = [...text.matchAll(new RegExp(`(?<![가-힣])${pattern}`, 'g'))]
  const last = matches.at(-1)
  return last ? last.index + last[0].length : -1
}

// 법률에만 약칭이 있고 시행령·시행규칙에는 비어 있기도 해, 비었으면 법률의 약칭에 붙여 만든다
const withAbbreviations = <T extends ReferenceLaw>(
  laws: T[],
): NamedLaw<T>[] => {
  const abbreviations = new Map(
    laws.map(({name, abbreviation}) => [name, abbreviation]),
  )
  return laws.map((law) => {
    const {name, abbreviation} = law
    const [suffix = ''] = name.match(/ (?:시행령|시행규칙)$/) ?? []
    const parent = suffix && abbreviations.get(name.slice(0, -suffix.length))
    const found = abbreviation ?? (parent ? `${parent}${suffix}` : null)
    return {law, names: toNames(name, found)}
  })
}

// "김천시 주차장 설치 및 관리 조례"를 "김천 주차장 조례"로 불러도 알아듣는다
const toNames = (name: string, abbreviation: string | null): string[] => {
  const names = abbreviation ? [name, abbreviation] : [name]
  if (!name.endsWith('조례')) return names
  const shortened = name.replace(/\s*설치\s*및\s*관리\s*조례$/, ' 조례')
  const withoutSuffix = [name, shortened].map((text) =>
    text.replace(
      /^([가-힣]{2,}?)(?:특별자치시|특별자치도|특별시|광역시|도|시|군|구)(?=\s)/,
      '$1',
    ),
  )
  return uniq([...names, shortened, ...withoutSuffix])
}

// 번호 바로 앞의 글이 가리키는 법. 저장하지 않은 법을 적었으면 다른 법을 대신 찾지 않게 빈 목록을 준다
const findLaws = <T>(text: string, laws: NamedLaw<T>[]): T[] => {
  const words = text.replace(/[「」]/g, ' ').trimEnd()
  const candidates = laws.flatMap(({law, names}) =>
    names.map((name) => ({
      law,
      end: findEnd(words, name),
      length: compact(name).length,
    })),
  )
  const end = Math.max(-1, ...candidates.map((item) => item.end))
  if (end === -1) {
    // "시행령 제85조", "건축 조례 제33조"처럼 이름의 뒤쪽만 적은 때
    const tail = compact(words)
    const isLawWord = LAW_WORD.test(tail)
    if (!isLawWord) return []
    return laws
      .filter(({names}) => names.some((name) => compact(name).endsWith(tail)))
      .map(({law}) => law)
  }
  // "건축법 시행규칙"에서 저장된 "건축법"만 맞은 때
  const isOtherLaw = LAW_WORD.test(words.slice(end).trim())
  if (isOtherLaw) return []
  const ended = candidates.filter((item) => item.end === end)
  const length = Math.max(...ended.map((item) => item.length))
  return uniq(
    ended.filter((item) => item.length === length).map(({law}) => law),
  )
}

/**
 * 질문에 적힌 조문·별표 번호를 찾는다. 법 이름을 적지 않고 번호만 적었으면 laws 모두에서 찾는다.
 * 번호가 없거나 어느 법인지 알 수 없으면 빈 목록이다.
 */
export const findProvisionReferences = <T extends ReferenceLaw>(
  question: string,
  laws: T[],
): ProvisionReference<T>[] => {
  const namedLaws = withAbbreviations(laws)
  const references: ProvisionReference<T>[] = []
  let previousEnd = 0
  let previousLaws = laws
  for (const match of question.matchAll(REFERENCE)) {
    const [text, annex, annexBranch, article, articleBranch] = match
    const isFirst = previousEnd === 0
    const between = question.slice(previousEnd, match.index)
    const lawText = isFirst ? between : between.replace(FOLLOWING, '')
    const found =
      lawText.trim() === '' ? previousLaws : findLaws(lawText, namedLaws)
    const paths = article
      ? [`제${article}조${articleBranch ? `의${articleBranch}` : ''}`]
      : annexBranch
        ? [`별표 ${annex}의${annexBranch}`, `별표 ${annex}-${annexBranch}`]
        : [`별표 ${annex}`]
    references.push(...found.map((law) => ({law, paths})))
    previousEnd = match.index + text.length
    previousLaws = found
  }
  return references
}
