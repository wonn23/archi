/**
 * 건축 조례·건축법령 본문에서 층수·높이를 제한하는 조문을 가려낸다. 조 제목의 낱말과 본문의 위임 조문 인용으로만 가리며,
 * 조문의 뜻을 해석하거나 적용 여부를 판단하지 않는다.
 */
import type {
  HeightArticleSource,
  HeightArticleTopic,
  HeightRegulationArticle,
} from '@archi/types'
import type {OrdinanceArticle} from '@/regulation-limits/seed/building-ordinances/parse-sunlight-article'

/** 조 제목에 이 낱말이 있으면 높이·층수 조문으로 본다 */
const HEIGHT_TITLE = /높이|층수|가로구역|일조|채광|인동|고도/
/**
 * 높이·층수 조문이 아닌 조. 특별가로구역은 지정 도로 목록이고, 지표높이는 건축선 후퇴 부분의 포장이다.
 * 이행강제금·건축위원회 기능·절차 조는 본문이 높이 제한 조문을 인용만 한다.
 */
const EXCLUDED_TITLE = /특별가로구역|지표\s*높이|바닥포장|이행강제금|기능|절차/
/**
 * 본문이 인용하는 높이 제한 조문: 건축법 제60조(높이 제한)·제61조(일조 높이 제한), 건축법 시행령 제82조(가로구역 높이)·제86조(일조 높이).
 * 조례는 '법', '영'으로 줄여 쓴다. 한글 바로 뒤에 붙은 '법'(주택법 등)은 다른 법이라 건축법으로 쓸 때는 이름을 다 적은 것만 본다.
 */
const CITED_PROVISION = new RegExp(
  [
    '(?<![가-힣])법\\s*제(?:60|61)조',
    '건축법\\s*제(?:60|61)조',
    '(?<![가-힣])영\\s*제(?:82|86)조',
    '건축법\\s*시행령\\s*제(?:82|86)조',
  ].join('|'),
)
const HEIGHT_WORD = /높이|층수/

/** 조 제목으로 내용을 가른다. 완화·특례가 가로구역·높이보다 먼저 와야 '높이 제한 완화'가 완화로 나뉜다. */
const topicOfTitle = (title: string): HeightArticleTopic => {
  if (/일조|채광|인동/.test(title)) return 'SUNLIGHT'
  if (/완화/.test(title)) return 'RELAXATION'
  if (/특례/.test(title)) return 'SPECIAL'
  if (/가로구역/.test(title)) return 'STREET_BLOCK'
  return 'HEIGHT_FLOOR'
}

/** 조 하나가 층수·높이 조문인지 본다. 아니면 null, 맞으면 내용과 찾은 이유. */
export const classifyHeightArticle = (
  articleTitle: string,
  text: string,
): {topic: HeightArticleTopic; matchedBy: string[]} | null => {
  if (EXCLUDED_TITLE.test(articleTitle)) return null
  const titleWord = HEIGHT_TITLE.exec(articleTitle)?.[0]
  if (titleWord) {
    return {
      topic: topicOfTitle(articleTitle),
      matchedBy: [`조 제목에 "${titleWord}" 포함`],
    }
  }
  const cited = CITED_PROVISION.exec(text)?.[0]
  if (cited && HEIGHT_WORD.test(text)) {
    return {
      topic: 'RELATED',
      matchedBy: [`본문이 높이 제한 조문(${cited.replace(/\s+/g, ' ')}) 인용`],
    }
  }
  return null
}

const TOPIC_ORDER: Record<HeightArticleTopic, number> = {
  STREET_BLOCK: 0,
  HEIGHT_FLOOR: 1,
  SUNLIGHT: 2,
  RELAXATION: 3,
  SPECIAL: 4,
  RELATED: 5,
}

/** 내용별로 묶고, 같은 내용 안에서는 조 번호 순으로 정렬한다. */
export const sortHeightArticles = (
  articles: HeightRegulationArticle[],
): HeightRegulationArticle[] =>
  [...articles].sort(
    (a, b) =>
      TOPIC_ORDER[a.topic] - TOPIC_ORDER[b.topic] ||
      articleNumber(a.article) - articleNumber(b.article),
  )

/** '제59조의2' → 59.2 처럼 정렬용 숫자로 바꾼다. 읽지 못하면 맨 뒤. */
const articleNumber = (article: string): number => {
  const match = /제(\d+)조(?:의(\d+))?/.exec(article)
  if (!match) return Number.MAX_SAFE_INTEGER
  return Number(match[1]) + Number(match[2] ?? 0) / 100
}

/** 조례 본문의 '제33조(가로구역별 건축물 높이 제한) 시장이 …' 머리말을 조 번호·제목·본문으로 나눈다. */
const ORDINANCE_HEAD = /^(제\d+조(?:의\d+)?)\s*\(([^)]*)\)\s*/

/** 건축 조례 본문의 조문 목록에서 층수·높이 조문만 골라 돌려준다. 장·절 제목(조문여부 N)은 건너뛴다. */
export const toOrdinanceHeightArticles = (
  ordinanceTitle: string,
  articles: readonly OrdinanceArticle[],
): HeightRegulationArticle[] => {
  const found: HeightRegulationArticle[] = []
  for (const item of articles) {
    if (item.조문여부 !== 'Y') continue
    const content = (item.조내용 ?? '').trim()
    const head = ORDINANCE_HEAD.exec(content)
    if (!head) continue
    const [label, article, articleTitle] = head
    const text = content.slice(label.length).trim()
    const matched = classifyHeightArticle(articleTitle, text)
    if (!matched) continue
    found.push({
      source: 'ORDINANCE',
      title: ordinanceTitle,
      article,
      articleTitle,
      text,
      ...matched,
      storedAt: null,
    })
  }
  return sortHeightArticles(found)
}

/** 법제처 법령 본문(조문단위)의 항·호 */
interface LawParagraph {
  항번호?: string
  항내용?: string | string[]
  호?: LawItem | LawItem[]
}
interface LawSubItem {
  목내용?: string | string[]
}
interface LawItem {
  호내용?: string | string[]
  목?: LawSubItem | LawSubItem[]
}
export interface LawArticleUnit {
  조문번호?: string
  조문가지번호?: string
  조문제목?: string
  조문여부?: string
  조문내용?: string
  항?: LawParagraph | LawParagraph[]
}

const asArray = <T>(value: T | T[] | undefined): T[] =>
  value === undefined ? [] : ([value].flat() as T[])

const asText = (value: string | string[] | undefined): string =>
  asArray(value).join('\n').trim()

/** 법제처 법령 조문 하나를 항·호·목까지 이어 붙인 본문으로 바꾼다. 항이 없으면 조문내용(제목 머리말 제외)을 쓴다. */
export const lawArticleText = (unit: LawArticleUnit): string => {
  const lines = asArray(unit.항).flatMap((paragraph) => [
    asText(paragraph.항내용),
    ...asArray(paragraph.호).flatMap((item) => [
      asText(item.호내용),
      ...asArray(item.목).map((subItem) => asText(subItem.목내용)),
    ]),
  ])
  const joined = lines.filter(Boolean).join('\n')
  if (joined) return joined
  return (unit.조문내용 ?? '')
    .replace(/^제\d+조(?:의\d+)?\([^)]*\)\s*/, '')
    .trim()
}

/** 법령 본문 응답(법령.조문.조문단위)에서 조 번호에 맞는 조문을 층수·높이 조문으로 바꾼다. 없거나 본문이 비면 null. */
export const toLawHeightArticle = (
  source: Exclude<HeightArticleSource, 'ORDINANCE'>,
  lawTitle: string,
  units: readonly LawArticleUnit[],
  articleNo: number,
): HeightRegulationArticle | null => {
  const unit = units.find(
    (item) =>
      item.조문여부 === '조문' &&
      Number(item.조문번호) === articleNo &&
      !item.조문가지번호,
  )
  if (!unit) return null
  const articleTitle = (unit.조문제목 ?? '').trim()
  const text = lawArticleText(unit)
  if (!text) return null
  const matched = classifyHeightArticle(articleTitle, text)
  return {
    source,
    title: lawTitle,
    article: `제${articleNo}조`,
    articleTitle,
    text,
    // 제목에 낱말이 없어도 이 조문은 상위 법령에서 직접 정한 것이라 높이 조문으로 둔다
    topic: matched?.topic ?? 'HEIGHT_FLOOR',
    matchedBy: matched?.matchedBy ?? ['상위 법령에서 높이 제한을 정한 조'],
    storedAt: null,
  }
}

/** 법령 본문 응답에서 조문단위 목록을 꺼낸다. 형식이 다르면 빈 목록. */
export const lawArticleUnits = (detail: unknown): LawArticleUnit[] => {
  const units = (detail as {법령?: {조문?: {조문단위?: unknown}}} | null)?.법령
    ?.조문?.조문단위
  return asArray(units as LawArticleUnit | LawArticleUnit[] | undefined)
}

/**
 * 법정동명(예: '경상북도 김천시 평화동')에서 건축 조례를 찾을 지자체 후보. 시·군·구가 있으면 그것을 먼저 쓰고, 없거나 조례가 없으면 시·도를 쓴다.
 * (서울특별시 종로구는 자체 건축 조례가 없어 '서울특별시 건축 조례'가 적용된다.)
 */
export const ordinanceJurisdictionCandidates = (address: string): string[] => {
  const [province, city] = address.split(/\s+/).filter(Boolean)
  if (!province) return []
  return city && /[시군구]$/.test(city)
    ? [`${province} ${city}`, province]
    : [province]
}
