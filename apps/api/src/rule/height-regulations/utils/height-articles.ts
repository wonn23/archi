/**
 * 저장해 둔 건축 조례·건축법령에서 층수·높이를 제한하는 조문을 가려낸다. 조 제목의 낱말과 본문의 위임 조문 인용으로만 가리며,
 * 조문의 뜻을 해석하거나 적용 여부를 판단하지 않는다.
 */
import type {
  HeightArticleSource,
  HeightArticleTopic,
  HeightRegulationArticle,
} from '@archi/types'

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

/** '제33조(가로구역별 건축물 높이 제한) 시장이 …'의 머리말. 제목은 따로 보여 주므로 본문에서 뗀다. */
const ARTICLE_HEAD = /^제\d+조(?:의\d+)?\s*\([^)]*\)\s*/

/** 저장해 둔 조 하나 */
export interface StoredArticle {
  path: string
  title: string
  body: string
}

const articleText = ({body}: StoredArticle): string =>
  body.trim().replace(ARTICLE_HEAD, '').trim()

/** 건축 조례의 조에서 층수·높이 조문만 골라 돌려준다. 별표와 부칙은 건너뛴다. */
export const toOrdinanceHeightArticles = (
  ordinanceTitle: string,
  articles: readonly StoredArticle[],
): HeightRegulationArticle[] => {
  const found = articles.flatMap((item) => {
    const {path, title: articleTitle} = item
    if (!/^제\d+조/.test(path)) return []
    const text = articleText(item)
    const matched = classifyHeightArticle(articleTitle, text)
    if (!matched) return []
    return {
      source: 'ORDINANCE' as const,
      title: ordinanceTitle,
      article: path,
      articleTitle,
      text,
      ...matched,
      storedAt: null,
    }
  })
  return sortHeightArticles(found)
}

/** 상위 법령의 조 하나를 층수·높이 조문으로 바꾼다. 본문이 비면 null. */
export const toLawHeightArticle = (
  source: Exclude<HeightArticleSource, 'ORDINANCE'>,
  lawTitle: string,
  item: StoredArticle,
): HeightRegulationArticle | null => {
  const {path, title: articleTitle} = item
  const text = articleText(item)
  if (!text) return null
  const matched = classifyHeightArticle(articleTitle, text)
  return {
    source,
    title: lawTitle,
    article: path,
    articleTitle,
    text,
    // 제목에 낱말이 없어도 이 조문은 상위 법령에서 직접 정한 것이라 높이 조문으로 둔다
    topic: matched?.topic ?? 'HEIGHT_FLOOR',
    matchedBy: matched?.matchedBy ?? ['상위 법령에서 높이 제한을 정한 조'],
    storedAt: null,
  }
}
