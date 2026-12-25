const ARTICLE_PATTERN =
  /제(\d+)조(?:의(\d+))?(?:\s*별표\s*(\d+))?(?:제(\d+)항)?(?:제(\d+)호)?/

/** 조문 표기('제59조의2제4항제1호', '제46조 별표 24제19호')를 [조, 가지번호, 별표, 항, 호] 순서값으로 바꾼다. 읽지 못하면 null. */
export const parseArticle = (article: string): number[] | null => {
  const annex = /^별표\s*(\d+)(?:\s*제(\d+)호)?/.exec(article)
  // 조 없이 별표만 적은 표기('별표 3')는 모든 조문 뒤에 번호순으로 둔다
  if (annex)
    return [
      Number.MAX_SAFE_INTEGER,
      0,
      Number(annex[1]),
      0,
      Number(annex[2] ?? 0),
    ]
  const match = ARTICLE_PATTERN.exec(article)
  if (!match) return null
  const order = match
    .slice(1)
    .map((part) => (part === undefined ? 0 : Number(part)))
  // 주차장 조례는 위임 조항 뒤에 별표와 호를 따로 적기도 한다.
  const suffix = /,\s*별표\s*(\d+)(?:\s*제(\d+)호)?/.exec(article)
  if (suffix) {
    order[2] = Number(suffix[1])
    order[4] = Number(suffix[2] ?? 0)
  }
  return order
}

/** 조문 번호 순으로 비교한다. 읽지 못하는 표기는 맨 뒤로 보낸다. */
export const compareArticles = (a: string, b: string): number => {
  const left = parseArticle(a)
  const right = parseArticle(b)
  if (!left || !right) return Number(!left) - Number(!right)
  const index = left.findIndex((part, i) => part !== right[i])
  return index === -1 ? 0 : left[index] - right[index]
}
