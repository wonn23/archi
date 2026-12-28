import {toArticleNumber, toList} from '@/common/utils/legal-blocks'
import type {
  DelegatedArticle,
  DelegatingArticle,
  DelegationGroup,
} from '@/law-open-api/utils/law-linkage'
import type {ProvisionItem} from '@/law/entities/provision-text.entity'
import {range, uniq} from 'lodash'

// 법제처 위임법령 응답을 provision_link로 만들 연결로 바꾸는 순수 함수

/** 하위 법령·행정규칙의 자리가 이 법의 toPath에서 위임받은 연결 */
export interface DelegationRef {
  /** 하위 법의 이름. 응답이 어느 법인지 적지 않으면 여럿이고, 조 번호와 제목으로 가린다 */
  names: string[]
  path: string
  title: string | null
  toPath: string
}

/** 이 법의 fromPath가 다른 법(또는 이 법)의 조나 별표를 인용한 연결 */
export interface CitationRef {
  fromPath: string
  /** 인용한 조의 제목. 다른 시행본에서는 같은 번호가 다른 조일 수 있어 함께 본다 */
  fromTitle: string
  /** 여럿이면 글만으로 어느 법인지 정하지 못한 것이라 조 제목으로 가린다 */
  lawNames: string[]
  toPath: string
  title: string
  /** "제44조부터 제47조"의 마지막 조. 하나만 가리키면 null */
  lastPath: string | null
  /** 응답에 적힌 인용한 글("제44조부터 제47조", "같은 법 제3조") */
  line: string
  /** 인용한 항·호의 위치(제2항제1호). 조 전체면 빈 문자열 */
  place: string
}

export interface LawLinks {
  delegations: DelegationRef[]
  citations: CitationRef[]
}

/** 가운뎃점과 띄어쓰기를 다르게 적은 법 이름과 조 제목을 같은 것으로 본다 */
export const toComparableName = (name: string): string =>
  name.replace(/[\sㆍ·‧・･.]/g, '')

/** 별표 제목 뒤의 "(제3조의5 관련)"은 적기도 하고 빼기도 한다 */
export const toComparableTitle = (title: string): string =>
  toComparableName(title.replace(/\([^()]*관련\s*\)\s*$/, ''))

// 거의 모든 법에 있어 제목이 같아도 같은 조라고 볼 수 없는 것
const COMMON_TITLE =
  /^(?:목적|정의|용어의정의|적용범위|벌칙|과태료|양벌규정|청문|수수료|보고및검사|다른법률과의관계|권한의위임|업무의위탁)/

export const isCommonTitle = (title: string): boolean =>
  !title.trim() || COMMON_TITLE.test(toComparableTitle(title))

const DELEGATION_WORD = /대통령령|총리령|부령|규칙/

// 구분 없이 온 항목은 "대통령령으로 정하는"처럼 맡긴 글이 아니면 인용이다
const isCitation = (group: DelegationGroup): boolean => {
  const {위임구분, 위임법령조문정보} = group
  const kinds = toList(위임구분)
  return kinds.length > 0
    ? kinds.includes('인용법령')
    : toList(위임법령조문정보).some(
        ({링크텍스트 = ''}) => !DELEGATION_WORD.test(링크텍스트),
      )
}

const namesOf = ({위임법령제목}: DelegationGroup): string[] =>
  uniq(toList(위임법령제목))

const RANGE =
  /제\s*(\d+)\s*조(?:\s*의\s*(\d+))?\s*(?:부터|내지|~)\s*제\s*(\d+)\s*조(?:\s*의\s*(\d+))?/

const isWholeLaw = ({위임법령조문번호}: DelegatedArticle): boolean =>
  Number(위임법령조문번호) === 0

const ANNEX = /별표\s*(\d+)(?:\s*의\s*(\d+))?$/

// 별표도 조문번호 자리에 번호만 오므로 글을 보고 가른다
const toPathOf = (article: DelegatedArticle, wholePath: string): string => {
  const {라인텍스트 = '', 위임법령조문번호, 위임법령조문가지번호} = article
  const annex = ANNEX.exec(라인텍스트.trim())
  if (annex) return `별표 ${annex[1]}${annex[2] ? `의${annex[2]}` : ''}`
  return isWholeLaw(article)
    ? wholePath
    : toArticleNumber(위임법령조문번호, 위임법령조문가지번호)
}

// 하위 법 이름 없이 온 항목은 "대통령령"이면 시행령, 아니면 시행규칙 가운데에서 찾는다
const guessNames = (
  {링크텍스트 = ''}: DelegatedArticle,
  groups: DelegationGroup[],
): string[] => {
  const kind = 링크텍스트.includes('대통령령') ? '시행령' : '시행규칙'
  return uniq(
    groups
      .filter(({위임구분}) => toList(위임구분).includes(kind))
      .flatMap(namesOf),
  )
}

// 시행령·시행규칙의 "법"은 그 법률, 시행규칙의 "영"은 그 시행령이다
const abbreviatedLaw = (word: string, ownName: string): string | null => {
  const [, lawName, kind] = /^(.+) (시행령|시행규칙)$/.exec(ownName) ?? []
  if (!lawName) return null
  if (word === '법') return lawName
  return word === '영' && kind === '시행규칙' ? `${lawName} 시행령` : null
}

/**
 * 인용한 법의 이름. 「건설산업기본법」 제2조처럼 낫표가 있으면 그 이름이다.
 * "제51조", "같은 법 제3조"처럼 글만으로 정할 수 없으면 함께 온 이름을 모두 준다.
 */
const citedLawNames = (
  line: string,
  names: string[],
  ownName: string,
): string[] => {
  const quoted = /「([^」]+)」/.exec(line)?.[1]?.trim()
  if (quoted) return [quoted]
  const word = /^(법|영)\s*(?:제\s*\d|별표)/.exec(line)?.[1]
  const abbreviated = word && abbreviatedLaw(word, ownName)
  if (abbreviated) return [abbreviated]
  if (/^별표/.test(line)) return [ownName]
  const isSameAsBefore = /^(?:같은|동)\s*(?:법|영|규칙)/.test(line)
  return isSameAsBefore
    ? names.filter((name) => name !== ownName)
    : uniq([...names, ownName])
}

/**
 * wholePath는 조를 정하지 않은 연결이 붙는 자리('전체')다.
 * 자치법규에 맡긴 것은 조 번호 없이 이름만 와서 쓰지 않는다. 조 번호까지 오는 연계 목록으로 잇는다.
 */
export const toLawLinks = (
  articles: DelegatingArticle[],
  ownName: string,
  wholePath: string,
): LawLinks => {
  const links: LawLinks = {
    delegations: [],
    citations: [],
  }
  const allGroups = articles.flatMap(({위임정보}) => toList(위임정보))
  for (const {조정보, 위임정보} of articles) {
    const ownPath = toArticleNumber(조정보.조문번호, 조정보.조문가지번호)
    for (const group of toList(위임정보)) {
      const names = namesOf(group)
      const cited = toList(group.위임법령조문정보)
      if (isCitation(group)) {
        // 조까지 적은 인용은 법 이름만의 항목(조문번호 0)이 하나 더 온다
        const linesWithArticle = new Set(
          cited
            .filter((article) => !isWholeLaw(article))
            .map(({조항호목, 라인텍스트}) => `${조항호목}|${라인텍스트}`),
        )
        for (const article of cited) {
          const {조항호목, 라인텍스트 = ''} = article
          const hasArticle = linesWithArticle.has(`${조항호목}|${라인텍스트}`)
          if (isWholeLaw(article) && hasArticle) continue
          const line = 라인텍스트.trim()
          // 여러 조는 조문번호에 "44,45,46"처럼 오고 가지번호가 빠지기도 해 글에서 처음과 끝을 읽는다
          const ends = RANGE.exec(line)
          links.citations.push({
            fromPath: ownPath,
            fromTitle: 조정보.조문제목 ?? '',
            lawNames: citedLawNames(line, names, ownName),
            toPath: ends
              ? toArticleNumber(ends[1]!, ends[2])
              : toPathOf(article, wholePath),
            title: article.위임법령조문제목 ?? '',
            lastPath: ends ? toArticleNumber(ends[3]!, ends[4]) : null,
            line,
            place: 조항호목?.slice(ownPath.length) ?? '',
          })
        }
        continue
      }
      for (const article of cited) {
        links.delegations.push({
          names: names.length > 0 ? names : guessNames(article, allGroups),
          path: toPathOf(article, wholePath),
          title: isWholeLaw(article)
            ? null
            : (article.위임법령조문제목 ?? null),
          toPath: ownPath,
        })
      }
      for (const {위임행정규칙제목} of toList(group.위임행정규칙조문정보)) {
        links.delegations.push({
          names: [위임행정규칙제목],
          path: wholePath,
          title: null,
          toPath: ownPath,
        })
      }
    }
  }
  return links
}

const REFERENCE = String.raw`제\s*\d+\s*[조항호](?:\s*의\s*\d+)?`
const JOINER = String.raw`(?:각\s*호|[가-하]목|부터|까지|내지|또는|및|와|과|[,ㆍ·~\s])*`
// "제44조부터 제47조까지, 제51조 및 제57조"처럼 이어진 인용 한 묶음
const REFERENCES = new RegExp(`${REFERENCE}(?:${JOINER}${REFERENCE})*`, 'g')

/**
 * "제51조"처럼 조부터 적은 인용이 어느 법의 조인지 앞글로 정한다. 다른 법의 조는 이어진 묶음 바로 앞에 「도로법」이나
 * "같은 법"을 적고, 아무것도 없으면 이 법의 조다. 같은 글이 여러 번 나와 서로 다른 법이거나 "같은 법"이면 null
 */
export const lawNameFromText = (
  text: {body: string; items: ProvisionItem[]},
  ref: Pick<CitationRef, 'place' | 'line'>,
  ownName: string,
): string | null => {
  const {body, items} = text
  const {place, line} = ref
  if (!/^제\s*\d/.test(line)) return null
  const source = items.find(({path}) => path === place)?.text ?? body
  const names = [...source.matchAll(REFERENCES)]
    .filter(([references]) => references.includes(line.replace(/\s*및$/, '')))
    .map(({index}) => {
      const head = source.slice(0, index).trimEnd()
      const quoted = /「([^」]+)」$/.exec(head)?.[1]
      if (quoted) return quoted.trim()
      if (/(?<![가-힣])이\s*(?:법|영|규칙)$/.test(head)) return ownName
      const word = /(?<!(?:같은|동)\s*)(?<![가-힣])(법|영)$/.exec(head)?.[1]
      if (word) return abbreviatedLaw(word, ownName)
      return /(?:[」법영령]|법률|규칙|규정|기준)$/.test(head) ? null : ownName
    })
  const [name = null, ...others] = uniq(names)
  return others.length === 0 ? name : null
}

const articleOrder = (path: string): number | null => {
  const match = /^제(\d+)조(?:의(\d+))?$/.exec(path)
  return match ? Number(match[1]) * 1000 + Number(match[2] ?? 0) : null
}

/** 처음과 끝 사이의 조. savedPaths가 있으면 그 사이의 가지조(제50조의2)도 들어가고, 없으면 번호로만 채운다 */
export const toRangePaths = (
  first: string,
  last: string,
  savedPaths: string[],
): string[] => {
  const from = articleOrder(first)
  const to = articleOrder(last)
  if (from === null || to === null || from > to) return [first, last]
  const saved = savedPaths.filter((path) => {
    const order = articleOrder(path)
    return order !== null && order >= from && order <= to
  })
  if (saved.length > 0) return uniq([first, ...saved, last])
  const numbers = range(Math.ceil((from + 1) / 1000), Math.floor(to / 1000) + 1)
  return uniq([first, ...numbers.map((no) => `제${no}조`), last])
}
