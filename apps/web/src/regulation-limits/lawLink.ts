const ARTICLE_NO = /제\d+조(?:의\d+)?/
const ANNEX_NO = /별표\s*(\d+)(?:\s*의\s*(\d+))?/
const ORDINANCE_PAGE = /\/ordinInfoP\.do\?(?:.*&)?ordinSeq=(\d+)/

/** 근거 하나가 가리키는 법령·조례와 조문 */
export interface LawReference {
  /** 법령명 또는 조례명 */
  title: string
  /** 조문(예: '제38조제1항제3호', '제10조제1항, 별표 6 제1호') */
  article: string
  isOrdinance?: boolean
  /** 조례의 공포번호. 같은 이름의 조례가 여러 지자체에 있어 구분하는 데 쓴다. */
  promulgationNo?: string
  /** 저장된 원문 주소. 조례는 여기 든 일련번호로 그 시행본을 정확히 가리킨다. */
  sourceUrl?: string | null
}

/** 문장 속 '제38조제1항제3호가목', '별표7제4호'를 '제38조 제1항 제3호 가목', '별표 7 제4호'로 띄어 쓴다. */
export const spaceProvisions = (text: string): string =>
  text
    .replace(
      /(제\d+(?:-\d+)?[조항호](?:의\d+)?)(?=제\d|별표|[가-하]목(?!적))/g,
      '$1 ',
    )
    .replace(/([가-하]목)(?=\d+\))/g, '$1 ')
    .replace(/별표(?=\d)/g, '별표 ')
    .replace(/(별표 \d+(?:의\d+)?)(?=제\d|비고)/g, '$1 ')

/** 근거 표기를 조와 별표 단위로 나눈다. '제10조제1항, 별표 6 제1호'는 '제10조제1항'과 '별표 6 제1호'가 된다. */
export const splitArticle = (article: string): string[] =>
  article
    .replace(/,?\s*((?:영\s*)?별표\s*\d)/g, '\n$1')
    .replace(/,\s*(?=제\d+조)/g, '\n')
    .split('\n')
    .map((part) => part.trim())
    .filter(Boolean)

const isAnnex = (part: string): boolean => /^(?:영\s*)?별표/.test(part)

/** 근거 표기에 별표가 들어 있는지 */
export const hasAnnex = (article: string): boolean =>
  splitArticle(article).some(isAnnex)

/** 나눈 표기를 잇는 글자. 조에 딸린 별표는 '제24조 제1항 별표 7'처럼 쉼표 없이 띄어 쓴다. */
export const partSeparator = (previous: string, next: string): string =>
  !isAnnex(previous) && isAnnex(next) ? ' ' : ', '

/** 근거 표기를 '제24조 제1항 제4호 별표 7'처럼 띄어 쓴다. */
export const formatArticle = (article: string): string =>
  splitArticle(article)
    .map((part, index, parts) =>
      index === 0
        ? spaceProvisions(part)
        : partSeparator(parts[index - 1], part) + spaceProvisions(part),
    )
    .join('')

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

/** 원문 주소에 든 자치법규일련번호. 조례 원문이 아니면 undefined. */
const ordinanceSerialNo = (
  sourceUrl: LawReference['sourceUrl'],
): string | undefined => ORDINANCE_PAGE.exec(sourceUrl ?? '')?.[1]

/**
 * 법제처에서 해당 조문으로 바로 가는 주소. 법제처는 항·호 단위 주소가 없어 조까지만 가리킨다.
 * 조례는 지자체가 달라도 이름이 같은 경우가 있어(강원·경남 '고성군 건축 조례') 일련번호나 공포번호로 가리킨다.
 * 조례의 '제27조의2' 같은 조는 이름 주소로는 이동하지 않아, 일련번호를 알면 일련번호 주소를 쓴다.
 * 조 번호를 읽지 못하면 null.
 */
export const lawArticleUrl = (reference: LawReference): string | null => {
  const {title, article, isOrdinance, promulgationNo, sourceUrl} = reference
  const articleNo = ARTICLE_NO.exec(article)?.[0]
  if (!articleNo) return null
  const serialNo = ordinanceSerialNo(sourceUrl)
  if (serialNo) {
    const [no = '', branch] = articleNo.match(/\d+/g) ?? []
    const jo = `joNo=${no.padStart(4, '0')}`
    const joBranch = branch ? `&joBrNo=${branch.padStart(2, '0')}` : ''
    return `https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=${serialNo}&${jo}${joBranch}&docType=JO`
  }
  const category = isOrdinance ? '자치법규' : '법령'
  const version = isOrdinance && promulgationNo ? `/(${promulgationNo})` : ''
  return `https://www.law.go.kr/${category}/${encodeURIComponent(title)}${version}/${articleNo}`
}

/** 조례가 '영 별표 1'처럼 가리키는 시행령. 지금은 주차장 조례만 이렇게 적는다. */
const decreeOf = (title: string): string | null =>
  title.includes('주차장') ? '주차장법 시행령' : null

/**
 * 별표 본문을 보여 주는 주소. 법령은 법제처 별표 화면으로 바로 간다.
 * 조례의 별표 화면은 별표마다 다른 번호가 있어야 열려, api가 번호를 찾아 그 화면으로 보낸다.
 * 별표 번호를 읽지 못하면 null.
 */
export const lawAnnexUrl = (reference: LawReference): string | null => {
  const {title, article, isOrdinance, sourceUrl} = reference
  const [, no, branch] = ANNEX_NO.exec(article) ?? []
  if (!no) return null
  const isDecree = /^영\s*별표/.test(article)
  const name = isDecree ? decreeOf(title) : title
  if (!name) return null
  const annexNo = `${no}${branch ? `의${branch}` : ''}`
  if (isDecree || !isOrdinance) {
    const lawName = encodeURIComponent(name.replace(/\s/g, ''))
    return `https://www.law.go.kr/법령별표서식/(${lawName},별표${annexNo})`
  }
  const serialNo = ordinanceSerialNo(sourceUrl)
  const params = new URLSearchParams({
    title: name,
    annex: `별표 ${annexNo}`,
    ...(serialNo && {serialNo}),
  })
  return `/api/ordinance-annexes/page?${params}`
}

export interface ArticlePart {
  text: string
  /** 앞 표기와 잇는 글자. 첫 표기는 빈 문자열 */
  separator: string
  href: string | null
}

/** 근거 표기를 조 링크와 별표 링크로 나눈다. */
export const articleParts = (reference: LawReference): ArticlePart[] =>
  splitArticle(reference.article).map((part, index, parts) => {
    const target = {...reference, article: part}
    return {
      text: spaceProvisions(part),
      separator: index === 0 ? '' : partSeparator(parts[index - 1], part),
      href: isAnnex(part) ? lawAnnexUrl(target) : lawArticleUrl(target),
    }
  })
