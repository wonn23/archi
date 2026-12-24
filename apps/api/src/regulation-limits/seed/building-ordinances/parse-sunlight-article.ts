/**
 * 법제처 자치법규 본문 응답에서 건축조례의 일조 높이 제한 조를 찾아 규칙으로 읽는다.
 * 읽을 수 없으면 값을 추측하지 않고 사유와 함께 UNRESOLVED로 돌려준다. 수치는 원문 문자열 그대로 두고 계산하지 않는다.
 */
import type {OrdinanceSearchItem} from '@/legal/law-open-api/utils/ordinance'
import type {
  SunlightDistance,
  SunlightExemption,
  SunlightRuleEntry,
  SunlightTier,
} from './sunlight-rule'

/** 본문 응답의 조문 한 건 */
export interface OrdinanceArticle {
  조문번호?: string | string[]
  조제목?: string
  조내용?: string
  조문여부?: string
}

/** 본문 응답에서 이 파일이 쓰는 부분 */
export interface OrdinanceDetailBody {
  LawService: {
    자치법규기본정보: {
      자치법규명: string
      자치법규일련번호: string
      공포번호: string
      시행일자: string
    }
    조문?: {조?: OrdinanceArticle | OrdinanceArticle[]}
  }
}

const unresolved = (
  jurisdiction: string,
  reason: string,
  found: {ordinanceTitle?: string; officialId?: string; article?: string} = {},
): SunlightRuleEntry => {
  const {ordinanceTitle, officialId, article} = found
  return {
    status: 'UNRESOLVED',
    unresolved: {
      jurisdiction,
      reason,
      ordinanceTitle: ordinanceTitle ?? null,
      officialId: officialId ?? null,
      article: article ?? null,
    },
  }
}

const withoutSpaces = (text: string) => text.replace(/\s/g, '')

/** 관할명의 마지막 낱말(예: '경상북도 김천시' → '김천시', '서울특별시' → '서울특별시') */
export const localName = (jurisdiction: string) =>
  jurisdiction.split(' ').at(-1) ?? jurisdiction

/**
 * 전체버전 목록에서 기준일(YYYYMMDD)에 시행 중인 버전을 고른다. 최신공포본은
 * 공포만 되고 아직 시행하지 않은 버전일 수 있다(예: 2027-01-01 시행 영덕군 건축 조례).
 */
export const pickInForceVersion = (
  item: OrdinanceSearchItem,
  history: readonly OrdinanceSearchItem[],
  referenceDate: string,
): OrdinanceSearchItem =>
  item.시행일자 <= referenceDate
    ? item
    : (history
        .filter(
          ({자치법규명, 지자체기관명, 시행일자}) =>
            withoutSpaces(자치법규명) === withoutSpaces(item.자치법규명) &&
            지자체기관명 === item.지자체기관명 &&
            시행일자 <= referenceDate,
        )
        .sort((a, b) => a.시행일자.localeCompare(b.시행일자))
        .at(-1) ?? item)

export type OrdinancePick =
  | {ok: true; item: OrdinanceSearchItem; note: string | null}
  | {ok: false; reason: string}

/**
 * 목록 조회 결과에서 '○○ 건축 조례'(띄어쓰기 무관)와 이름이 정확히 같은 조례 하나를 고른다.
 * 건축물관리 조례·건축 기본 조례처럼 이름이 비슷한 조례는 고르지 않는다.
 */
export const pickBuildingOrdinance = (
  jurisdiction: string,
  items: readonly OrdinanceSearchItem[],
): OrdinancePick => {
  const name = localName(jurisdiction)
  // 광역시의 군은 조례명에 광역시 이름까지 쓴다(예: '대구광역시 군위군 건축 조례')
  const titles = [name, jurisdiction].map(
    (value) => `${withoutSpaces(value)}건축조례`,
  )
  const exact = items.filter((item) =>
    titles.includes(withoutSpaces(item.자치법규명)),
  )
  const sameOrg = exact.filter((item) => item.지자체기관명 === jurisdiction)
  if (sameOrg.length === 1) return {ok: true, item: sameOrg[0], note: null}
  // 시·도 이름이 바뀐 곳(예: 전라남도 → 전남광주통합특별시)은 기관명이 관할명과 다를 수 있다
  const sameName = exact.filter((item) =>
    item.지자체기관명.endsWith(` ${name}`),
  )
  if (sameOrg.length === 0 && sameName.length === 1) {
    return {
      ok: true,
      item: sameName[0],
      note: `법제처 지자체기관명이 '${sameName[0].지자체기관명}'이다`,
    }
  }
  if (exact.length === 0) {
    return {
      ok: false,
      reason: `'${name} 건축 조례'와 이름이 같은 현행 조례가 없다`,
    }
  }
  return {
    ok: false,
    reason: `이름이 같은 현행 조례가 여럿이다(${exact.map((item) => `${item.지자체기관명} ${item.자치법규일련번호}`).join(', ')})`,
  }
}

/**
 * 개정·신설 표시를 뺀다(예: '<개정 2023.12.26.>', '(2023.12.27.)', '[본조신설 2010.1.1]').
 * 삭제 표시('<삭제 2013.7.5.>', '〈삭제 …〉', '(삭 제)')는 호가 삭제된 것을 알 수 있게 '삭제'로 남긴다
 */
export const stripAnnotations = (text: string) =>
  text
    .replace(/[<〈(]\s*삭\s*제[^>〉)]*[>〉)]/g, ' 삭제 ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/〈[^〉]*〉/g, ' ')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(
      /\((?:개정|신설|본조신설|조전부개정|전문개정|조신설)?\s*\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.?\)/g,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim()

const CIRCLED_ONE = '①'.charCodeAt(0)

/** 조 본문을 항으로 나눈다. ①②… 가 차례대로 나올 때만 항의 시작으로 본다. 원문(개정 표시 포함)을 돌려준다 */
export const splitParagraphs = (body: string): Map<number, string> => {
  const starts: Array<{no: number; index: number}> = []
  for (let index = 0; index < body.length; index++) {
    const no = body.charCodeAt(index) - CIRCLED_ONE + 1
    if (no === starts.length + 1) starts.push({no, index})
  }
  const paragraphs = new Map<number, string>()
  starts.forEach(({no, index}, position) => {
    paragraphs.set(
      no,
      body.slice(index, starts[position + 1]?.index ?? body.length).trim(),
    )
  })
  return paragraphs
}

/** 항을 머리말과 각 호로 나눈다. '1.' '2.' … 가 차례대로 나올 때만 호의 시작으로 본다('1.5미터'는 호가 아니다) */
export const splitItems = (
  paragraph: string,
): {lead: string; items: string[]} => {
  const starts: number[] = []
  let from = 0
  for (let no = 1; ; no++) {
    // 앞이 숫자이거나 '숫자.'이면 소수(1.5)나 다른 번호(12.)의 일부다
    const match = new RegExp(`(?<!\\d)(?<!\\d\\.)${no}\\.(?!\\d)`).exec(
      paragraph.slice(from),
    )
    if (!match) break
    const index = from + match.index
    starts.push(index)
    from = index + `${no}.`.length
  }
  return {
    lead: paragraph.slice(0, starts[0] ?? paragraph.length).trim(),
    items: starts.map((start, position) =>
      paragraph
        .slice(start, starts[position + 1] ?? paragraph.length)
        .replace(/^\d+\.\s*/, '')
        .trim(),
    ),
  }
}

const NUMBER = String.raw`(\d+(?:\.\d+)?)`

/** 호 하나('높이 10미터 이하인 부분: … 1.5미터 이상')를 구간으로 읽는다. 읽을 수 없으면 사유 문자열 */
export const parseTier = (item: string): SunlightTier | string => {
  // '높이 10미터 이하인 부분: …', '… 부분은 …', '… 건축물은 …'(오산시)을 함께 읽는다
  const separator = /[:：]|부분은|건축물은/.exec(item)
  if (!separator) return `호에 ':'·'부분은'·'건축물은'이 없다: ${item}`
  const heightPart = item.slice(0, separator.index)
  const distancePart = item.slice(separator.index + separator[0].length)
  if (!heightPart.includes('높이'))
    return `호의 앞부분이 높이 구간이 아니다: ${item}`
  const over = new RegExp(
    `${NUMBER}\\s*미터\\s*(?:를|을)?\\s*(?:초과|넘는)`,
  ).exec(heightPart)
  const upTo = new RegExp(`${NUMBER}\\s*미터\\s*이하`).exec(heightPart)
  if (!over && !upTo) return `높이 구간을 읽지 못했다: ${item}`
  if (/배|이상으로서|다만/.test(distancePart)) {
    return `거리에 조건이 붙어 있다: ${item}`
  }
  const ratio = /높이\s*(?:의)?\s*(\d+)\s*분의\s*(\d+)/.exec(distancePart)
  const fixed = new RegExp(`${NUMBER}\\s*미터`).exec(distancePart)
  if (ratio && fixed) return `거리에 고정값과 비율이 함께 있다: ${item}`
  const distance: SunlightDistance | null = ratio
    ? {kind: 'HEIGHT_RATIO', ratio: `${ratio[2]}/${ratio[1]}`}
    : fixed
      ? {kind: 'FIXED_M', valueM: fixed[1]}
      : null
  if (!distance) return `거리를 읽지 못했다: ${item}`
  return {
    heightFromM: over?.[1] ?? null,
    heightToM: upTo?.[1] ?? null,
    distance,
  }
}

/** 구간 항이 인용한 상위 조문. '시행령'은 '영'으로 맞춘다 */
export const citedProvisions = (text: string) => [
  ...new Set(
    [
      ...text.matchAll(
        /(「건축법 시행령」|「건축법」|법|영|시행령)\s*제(\d+)조(의\d+)?(제\d+항)?/g,
      ),
    ].map(
      ([, law, article, branch, paragraph]) =>
        `${law === '법' || law === '「건축법」' ? '법' : '영'} 제${article}조${branch ?? ''}${paragraph ?? ''}`,
    ),
  ),
]

/** 높이 구간 호의 첫머리('높이 10미터 …', '건축물 중 높이 10미터 …') */
const TIER_ITEM = /^(?:건축물\s*중\s*)?높이/

const isDeleted = (text: string) => /^\(?삭\s*제/.test(text)

const isExemption = (text: string) =>
  text.includes('제61조제4항') ||
  (/\d+\s*층\s*(?:이하|이내)/.test(text) && /적용하지/.test(text))

/** 일조 조를 고른다. 정북방향 문구가 있는 조를 먼저 보고, 없으면 영 제86조제1항·법 제61조제1항을 인용한 조를 본다 */
export const findSunlightArticle = (
  articles: readonly OrdinanceArticle[],
): {article: OrdinanceArticle; note: string | null} | string => {
  const candidates = articles.filter(
    ({조문여부, 조제목, 조내용}) =>
      조문여부 !== 'N' &&
      /일조/.test(조제목 ?? '') &&
      !/완화/.test(조제목 ?? '') &&
      조내용,
  )
  const north = candidates.filter(({조내용}) => 조내용?.includes('정북'))
  if (north.length === 1) return {article: north[0], note: null}
  if (north.length > 1)
    return `정북방향 문구가 있는 일조 조가 ${north.length}개다`
  const citing = candidates.filter(({조내용}) =>
    /제86조\s*제1항|제61조\s*제1항/.test(조내용 ?? ''),
  )
  if (citing.length === 1) {
    return {
      article: citing[0],
      note: '정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다',
    }
  }
  return candidates.length === 0
    ? '제목에 일조가 들어간 조가 없다'
    : `일조 조 후보 ${candidates.length}개 중 정북방향 문구나 위임 조문 인용으로 하나를 고르지 못했다`
}

/**
 * 구간이 빈틈·겹침 없이 이어지는지 본다. 첫 구간은 아래 끝이 없고, 각 구간의 시작은 앞 구간의 끝과 같고,
 * 마지막 구간은 위 끝이 없어야 한다(법 제61조 개정 뒤의 10m·17m 세 구간도 같은 규칙으로 본다)
 */
export const isContinuous = (tiers: readonly SunlightTier[]) =>
  tiers.length > 0 &&
  tiers[0].heightFromM === null &&
  tiers.at(-1)?.heightToM === null &&
  tiers.every(
    (tier, index) =>
      index === 0 ||
      (tiers[index - 1].heightToM !== null &&
        tier.heightFromM === tiers[index - 1].heightToM),
  )

export const toSunlightRule = (
  jurisdiction: string,
  body: OrdinanceDetailBody,
  pickNote: string | null = null,
): SunlightRuleEntry => {
  const {자치법규기본정보: info, 조문} = body.LawService
  const {자치법규명, 자치법규일련번호, 공포번호, 시행일자} = info
  const found = {ordinanceTitle: 자치법규명, officialId: 자치법규일련번호}
  const articles = [조문?.조 ?? []].flat()
  const picked = findSunlightArticle(articles)
  if (typeof picked === 'string') return unresolved(jurisdiction, picked, found)
  const content = (picked.article.조내용 ?? '').trim()
  const label = /^제(\d+)조(의\d+)?/.exec(content)
  if (!label) return unresolved(jurisdiction, '조 번호를 읽지 못했다', found)
  const article = label[0]
  const foundArticle = {...found, article}
  const paragraphs = splitParagraphs(content)
  if (paragraphs.size === 0) {
    return unresolved(
      jurisdiction,
      '항 번호(①)가 없어 구간 항을 정하지 못했다',
      foundArticle,
    )
  }
  // 구간 항은 대개 ①항이지만 면제 항이 먼저 오는 조례(예산군)가 있어 '높이'로 시작하는 호가 있는 첫 항을 고른다
  const tierEntry = [...paragraphs].find(([, text]) => {
    const {lead, items} = splitItems(stripAnnotations(text))
    return !isExemption(lead) && items.some((item) => TIER_ITEM.test(item))
  })
  if (!tierEntry) {
    return unresolved(
      jurisdiction,
      "'높이'로 시작하는 호가 있는 구간 항을 찾지 못했다",
      foundArticle,
    )
  }
  const [tierNo, first] = tierEntry
  const {items} = splitItems(stripAnnotations(first))
  // 삭제된 호 뒤에 같은 번호를 다시 쓴 조례(울산)는 호를 차례로 나눌 수 없다
  if (items.some((item) => isDeleted(item) && /높이.*미터/.test(item))) {
    return unresolved(
      jurisdiction,
      '삭제된 호와 같은 번호의 호가 다시 나와 호를 나누지 못했다',
      foundArticle,
    )
  }
  const live = items.filter((item) => !isDeleted(item))
  const tiers: SunlightTier[] = []
  for (const item of live) {
    const tier = parseTier(item)
    if (typeof tier === 'string')
      return unresolved(jurisdiction, tier, foundArticle)
    tiers.push(tier)
  }
  if (tiers.length < 2) {
    return unresolved(
      jurisdiction,
      `높이 구간이 ${tiers.length}개다(2개 이상이어야 한다)`,
      foundArticle,
    )
  }
  const continuous = isContinuous(tiers)
  if (!continuous) {
    return unresolved(
      jurisdiction,
      '구간이 빈틈이나 겹침 없이 이어지지 않는다',
      foundArticle,
    )
  }

  const others = [...paragraphs].filter(([no]) => no !== tierNo)
  const exemptionEntry = others.find(([, text]) =>
    isExemption(stripAnnotations(text)),
  )
  const exemption: SunlightExemption | null = exemptionEntry
    ? (() => {
        const [no, text] = exemptionEntry
        const {lead, items: conditions} = splitItems(stripAnnotations(text))
        return {
          article: `${article}제${no}항`,
          maxFloors: /(\d+)\s*층\s*(?:이하|이내)/.exec(lead)?.[1] ?? null,
          maxHeightM:
            new RegExp(
              `높이(?:가|는)?\\s*${NUMBER}\\s*미터\\s*(?:이하|이내)`,
            ).exec(lead)?.[1] ?? null,
          conditions: conditions.filter((condition) => !isDeleted(condition)),
        }
      })()
    : null
  const cited = citedProvisions(stripAnnotations(first))
  const notes = [
    pickNote,
    picked.note,
    live.length !== items.length ? '삭제된 호는 건너뛰었다' : null,
    tierNo !== 1 ? `구간이 제${tierNo}항에 있다` : null,
    live.some((item) => /^[^:：]*건축물은/.test(item))
      ? "호의 높이 구간이 '부분'이 아니라 '건축물은'으로 쓰여 있다"
      : null,
    exemption && (exemption.maxFloors === null || exemption.maxHeightM === null)
      ? '면제 항의 층수·높이를 읽지 못했다'
      : null,
  ].filter((note): note is string => note !== null)
  const effectiveFrom = `${시행일자.slice(0, 4)}-${시행일자.slice(4, 6)}-${시행일자.slice(6, 8)}`

  return {
    status: 'RESOLVED',
    rule: {
      jurisdiction,
      ordinanceTitle: 자치법규명,
      officialId: 자치법규일련번호,
      promulgationNo: 공포번호,
      effectiveFrom,
      article: `${article}제${tierNo}항`,
      tiers,
      exemption,
      clauses: [],
      citedProvisions: cited,
      citesRepealedProvision: cited.includes('영 제86조제1항'),
      sourceText: [first, exemptionEntry?.[1]].filter(Boolean).join('\n'),
      sourceUrl: `https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=${자치법규일련번호}`,
      verification: 'SOURCE_CHECKED',
      note: notes.length > 0 ? notes.join(' / ') : null,
    },
  }
}
