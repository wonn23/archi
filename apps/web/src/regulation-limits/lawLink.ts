const ARTICLE_NO = /제\d+조(?:의\d+)?/

/** '제38조제1항제3호'를 '제38조 제1항 제3호'로 띄어 쓴다. */
export const formatArticle = (article: string): string =>
  article.replace(/([조항호\d])(제\d)/g, '$1 $2')

/** '건축법 시행령 제86조제1항'을 법령명 '건축법 시행령'과 조문 '제86조제1항'으로 나눈다. 조 번호가 없으면 null. */
export const splitProvision = (
  provision: string,
): {title: string; article: string} | null => {
  const index = provision.search(ARTICLE_NO)
  if (index <= 0) return null
  return {
    title: provision.slice(0, index).trim(),
    article: provision.slice(index),
  }
}

/**
 * 법제처에서 해당 조문으로 바로 가는 주소. 법제처는 항·호 단위 주소가 없어 조까지만 가리킨다.
 * 조례는 지자체가 달라도 이름이 같은 경우가 있어(강원·경남 '고성군 건축 조례') 공포번호를 함께 적어 가리킨다.
 * 조 번호를 읽지 못하면 null.
 */
export const lawArticleUrl = (
  title: string,
  article: string,
  isOrdinance = false,
  promulgationNo?: string,
): string | null => {
  const articleNo = ARTICLE_NO.exec(article)?.[0]
  if (!articleNo) return null
  const category = isOrdinance ? '자치법규' : '법령'
  const version = isOrdinance && promulgationNo ? `/(${promulgationNo})` : ''
  return `https://www.law.go.kr/${category}/${encodeURIComponent(title)}${version}/${articleNo}`
}
