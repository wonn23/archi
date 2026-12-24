/**
 * 일조 조에서 정북 구간 항·면제 항을 뺀 나머지 항을 조문 레코드로 읽는다: 다세대주택 채광창 거리, 마주보는 건축물 사이 거리(인동거리),
 * 전통시장 복합형 상가건축물의 높이 비율, 담장·부속건축물 등의 적용제외.
 * 값을 하나로 정하지 못하면 추측하지 않고 원문만 담은 미구조화 레코드로 남긴다.
 */
import {
  type ClauseCondition,
  type ClauseEffect,
  type ClauseKind,
  type CollectedClause,
  decimalToFraction,
  obligationOf,
  toFullProvision,
} from './clause'
import {
  citedProvisions,
  type OrdinanceArticle,
  splitItems,
  splitParagraphs,
  stripAnnotations,
} from './parse-sunlight-article'

import type {SunlightRuleEntry} from './sunlight-rule'

/** 원문에서 떼어 낸 조각. path는 '제3항제1호가목'처럼 조 번호 뒤에 붙는 부분이다 */
interface Piece {
  path: string
  lead: string
  text: string
}

const MARKET = /시장정비사업|복합형\s*상가|전통시장\s*및\s*상점가/
const FACING = /마주\s*보|제3항\s*제?2호/
const NOT_APPLIED =
  /적용(?:을|은)?\s*(?:하지|받지)|적용\s*않|그러하지\s*(?:아니|않)|그렇지\s*않|예외로|제외한다/
const WINDOW_DISTANCE = /채광|다세대|제86조\s*제?\s*3항/
/** 이 조가 거리를 정하지 않고 다른 조·별표에 맡긴 항 */
const REFERS = /제\d+조(?:의\d+)?(?:의\s*규정)?에\s*따른다|별표\s*\d+/
const ACROSS_ZONES = /제54조제4항/
const URBAN_BEAUTY = /도시미관/
const MARKET_PROVISION =
  '전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항'
const SUB_ITEM_MARKS = '가나다라마바사아자차카타파하'

/** 호를 목(가., 나. …)으로 나눈다. 차례대로 나올 때만 목의 시작으로 본다 */
export const splitSubItems = (item: string) => {
  const starts: number[] = []
  let from = 0
  for (const mark of SUB_ITEM_MARKS) {
    const match = new RegExp(`(?<![가-힣])${mark}\\.(?!\\d)`).exec(
      item.slice(from),
    )
    if (!match) break
    starts.push(from + match.index)
    from += match.index + 2
  }
  return {
    lead: item.slice(0, starts[0] ?? item.length).trim(),
    subItems: starts.map((start, index) =>
      item
        .slice(start, starts[index + 1] ?? item.length)
        .replace(/^[가-하]\.\s*/, '')
        .trim(),
    ),
  }
}

const isDeleted = (text: string) => /^[\s,(]*삭\s*제/.test(text)

/** 항 하나를 더 나눌 수 없는 호·목까지 쪼갠다. 삭제된 호는 뺀다 */
const piecesOf = (path: string, paragraph: string): Piece[] => {
  const {lead, items} = splitItems(paragraph)
  // 호 없이 목만 있는 항이 있다(하남시)
  const nested = (prefix: string, head: string, text: string): Piece[] => {
    const {lead: itemLead, subItems} = splitSubItems(text)
    if (subItems.length < 2) return [{path: prefix, lead: head, text}]
    return subItems
      .map((subItem, index) => ({
        path: `${prefix}${SUB_ITEM_MARKS[index]}목`,
        lead: [head, itemLead].filter(Boolean).join(' '),
        text: subItem,
      }))
      .filter(({text}) => !isDeleted(text))
  }
  if (items.length === 0) return nested(path, '', lead)
  return items.flatMap((item, index) =>
    isDeleted(item) ? [] : nested(`${path}제${index + 1}호`, lead, item),
  )
}

const TIMES = /(\d+(?:\.\d+)?)\s*배/g
const METERS = /(\d+(?:\.\d+)?)\s*미터/g

const valuesOf = (pattern: RegExp, text: string) => [
  ...new Set([...text.matchAll(pattern)].map(([, value]) => value)),
]

const URBAN_HOUSING = /도시[형행]\s*생[활황]\s*[주추]택/
/** 도시형 생활주택 말고 다른 대상이 함께 적힌 조건 */
const OTHER_TARGET =
  /정비|재건축|재개발|리모델링|단지형|다세대\s*주택|공공임대|역세권|제로에너지|예정지역|미터/
/** 비율이 여럿이어도 '기본 비율 + 조건별 비율'로 읽을 수 없는 문장 */
const UNREADABLE_RATIO =
  /기타의|그\s*밖의\s*경우|높은\s*건축물\s*(?:의\s*)?각|겹치지|비행안전|부대시설|복리시설|측벽은|[주부]개구부/

type FacingRead = {
  /** 조번호 뒤에 붙는 말(예: ' 괄호') */
  suffix: string
  effect: ClauseEffect
  condition: ClauseCondition | null
}

const LOWER_CONDITION =
  '서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우'

/** 비율과 비율 사이의 글에서 조건 대상만 남긴다(') 이상. 다만, 도시형 생활주택의 경우에는' → '도시형 생활주택') */
const targetOf = (text: string) =>
  text
    .replace(
      /^[\s,.()（）[\]]*(?:이상)?(?:으로\s*(?:하며|한다|할 수 있으며))?[\s,.()（）[\]]*/,
      '',
    )
    .replace(/^이상[\s,.)]*/, '')
    .replace(/^.*(?:다만\s*,?|단\s*,)\s*/, '')
    .replace(/(?:은|는)\s*낮은\s*건축물\s*각\s*부분의?\s*높이의\s*$/, '')
    .replace(/^[,\s]*(?:그리고|및)\s*/, '')
    .replace(/\s*\d+미터\s*이상으로[서써]\s*$/, '')
    .replace(/(?:의|인)?\s*경우(?:에는|에)?\s*$/, '')
    .replace(/(?:에는|은|는)\s*$/, '')
    .trim()

/** 인동거리 한 조각을 기본 비율과 조건별 비율로 읽는다. 한 가지로 읽지 못하면 null */
const readFacing = (original: string): FacingRead[] | null => {
  const text = original.replace(/0\.5\s*(?:제곱미터|미터)/g, '')
  if (/측벽(?:이|과)/.test(text)) {
    const meters = valuesOf(METERS, text)
    if ([...text.matchAll(TIMES)].length > 0 || meters.length !== 1) return null
    return [
      {
        suffix: '',
        effect: {minDistanceM: meters[0]},
        condition: {
          manual: /측벽과\s*측벽/.test(text)
            ? '측벽과 측벽이 마주보는 경우'
            : '채광창이 없는 벽면과 측벽이 마주보는 경우',
        },
      },
    ]
  }
  if (UNREADABLE_RATIO.test(text)) return null
  const ratios = [...text.matchAll(TIMES)]
  if (ratios.length === 0) return null
  const [first, ...rest] = ratios
  const head = text.slice(0, first.index)
  const baseIsUrban = URBAN_HOUSING.test(head) && !/포함/.test(head)
  const lower = /낮은\s*건축물/.test(head)
  if (baseIsUrban) {
    // 호 전체가 '도시형 생활주택 중 단지형 다세대주택' 같은 대상 하나에만 적용된다(서울 제4호)
    const only = valuesOf(METERS, head)
    if (rest.length > 0 || only.length > 1) return null
    return [
      {
        suffix: '',
        effect: {
          baseBuilding: lower ? 'LOWER' : 'SELF',
          heightRatio: decimalToFraction(first[1]),
          urbanHousingHeightRatio: null,
          minDistanceM: only[0] ?? null,
        },
        condition: {
          manual: targetOf(head).replace(/^.*불구하고\s*/, ''),
        },
      },
    ]
  }
  const alternatives = rest.map((match, index) => {
    const previous = ratios[index]
    const between = text.slice(previous.index + previous[0].length, match.index)
    return {
      target: targetOf(between),
      ratio: decimalToFraction(match[1]),
      minDistanceM: valuesOf(METERS, between)[0] ?? null,
    }
  })
  if (
    alternatives.some(
      ({target}) => !/주택|사업|특별법|특례법|정비법|정비/.test(target),
    )
  )
    return null
  const last = ratios.at(-1) ?? first
  const meters = [
    ...valuesOf(METERS, head),
    ...valuesOf(METERS, text.slice(last.index)),
  ]
  if (meters.length > 1) return null
  // '1배(도시형 생활주택 포함)'은 도시형 생활주택도 같은 비율이다
  const included = /도시[형행]\s*생[활황]\s*주택(?:을)?\s*포함/.test(text)
  const urban = alternatives.find(({target}) => URBAN_HOUSING.test(target))
  const baseRatio = decimalToFraction(first[1])
  const baseBuilding = lower ? ('LOWER' as const) : ('SELF' as const)
  const minDistanceM = meters[0] ?? null
  const others = alternatives.filter(
    ({target, minDistanceM: min}) =>
      OTHER_TARGET.test(target) || min !== null || !URBAN_HOUSING.test(target),
  )
  // 단지형 다세대처럼 도시형 생활주택의 일부만 다른 비율이면 도시형 생활주택 비율로 쓰지 않는다
  const urbanRatio =
    urban && !/단지형/.test(urban.target) && urban.minDistanceM === null
      ? urban.ratio
      : included
        ? baseRatio
        : null
  return [
    {
      suffix: '',
      effect: {
        baseBuilding,
        heightRatio: baseRatio,
        urbanHousingHeightRatio: urbanRatio,
        minDistanceM,
      },
      condition: lower ? {manual: LOWER_CONDITION} : null,
    },
    ...others.map(({target, ratio, minDistanceM: min}, index) => ({
      suffix: ` 예외${index + 1}`,
      effect: {
        baseBuilding,
        heightRatio: ratio,
        urbanHousingHeightRatio: null,
        minDistanceM: min ?? minDistanceM,
      },
      condition: lower
        ? {all: [{manual: LOWER_CONDITION}, {manual: target}]}
        : {manual: target},
    })),
  ]
}

/** 가목과 나목을 한 문장에 적은 조각을 둘로 나눈다('… 1배를 말하고, 영 제86조제3항제2호나목에서 …') */
const splitFacing = (piece: Piece): Piece[] => {
  const {path, lead, text} = piece
  const parts = text
    .replace(/[“"][^”"]*[”"]/g, '')
    .split(
      /,\s*(?=영\s*제86조제3항제2호\s*나목)|(?:다만|단)\s*,\s*(?=서로\s*마주)/,
    )
  return parts.map((part, index) => ({
    path: index === 0 ? path : `${path} 후단`,
    lead,
    text: part,
  }))
}

/** 공동주택 높이 ≤ 채광창에서 인접 대지경계선까지 거리 × 배수(영 제86조제3항제1호를 옮긴 호) */
const HOUSING_HEIGHT =
  /수평거리의\s*(\d+(?:\.\d+)?)\s*배\s*(?:이하)?\s*\((근린상업지역\s*또는\s*준주거지역|준주거지역)\s*안?의\s*건축물은\s*(\d+(?:\.\d+)?)\s*배/

const MARKET_ZONE = /(일반주거|준주거|준공업)지역/g

export const readSunlightClauses = (
  /** 조 번호(예: '제36조') */
  article: string,
  /** 조 본문. 조 번호와 제목을 포함해도 된다 */
  content: string,
  /** 이미 다른 레코드로 읽은 항 번호(정북 구간, 면제) */
  readParagraphs: readonly number[] = [],
): CollectedClause[] => {
  const split = splitParagraphs(content)
  const paragraphs: Array<[number | null, string]> =
    split.size > 0
      ? [...split]
      : [[null, content.replace(/^제\d+조(?:의\d+)?\s*\([^)]*\)/, '').trim()]]
  return paragraphs.flatMap(([no, paragraph]): CollectedClause[] => {
    // 조 끝에 다음 장 제목이 붙어 오는 곳이 있다(구리시)
    const original = paragraph.replace(/\n\s*제\S+장\s[^\n]*$/, '').trim()
    if (no !== null && readParagraphs.includes(no)) return []
    const path = no === null ? '' : `제${no}항`
    const text = stripAnnotations(original).replace(/^[①-⑳]\s*/, '')
    if (isDeleted(text) || text === '') return []
    const {lead} = splitItems(text)
    const make = (
      kind: ClauseKind,
      metric: string,
      fallback: string,
      rest: Partial<CollectedClause> = {},
    ): CollectedClause => {
      const cited = citedProvisions(lead)
        .filter((item) =>
          /^(?:법 제(?:5|54|61)조|영 제(?:6|86|119)조)/.test(item),
        )
        .map(toFullProvision)
      return {
        article: `${article}${path}`,
        kind,
        metric,
        delegatedBy: cited.length > 0 ? cited : [fallback],
        scope: null,
        condition: null,
        effect: null,
        obligation: obligationOf(text),
        sourceText: original,
        note: null,
        ...rest,
      }
    }
    const unread = (metric: string, fallback: string, reason: string) => [
      make('미구조화', metric, fallback, {
        note: `${reason}. 원문을 확인해야 함`,
      }),
    ]
    const pieces = piecesOf(path, text)
    const pieceText = ({lead: head, text: body}: Piece) =>
      [head, body].filter(Boolean).join('\n')

    if (MARKET.test(text)) {
      const clauses = pieces.map((piece): CollectedClause | null => {
        const inItem = [...piece.text.matchAll(MARKET_ZONE)]
        const zones = [
          ...new Set(
            (inItem.length > 0
              ? inItem
              : [...piece.lead.matchAll(MARKET_ZONE)]
            ).map(([zone]) => zone),
          ),
        ]
        const times = valuesOf(TIMES, piece.text)
        // 용도지역을 '주거지역 및 공업지역'처럼 넓게 적은 곳은 사람이 확인한다
        if (times.length !== 1 || (zones.length === 0 && /지역/.test(text)))
          return null
        const site = '전통시장 시장정비사업 공동주택을 갖춘 복합형 상가건축물'
        return make('조건부한도', '채광높이비율', '건축법 제61조제2항', {
          article: `${article}${piece.path}`,
          delegatedBy: ['건축법 제61조제2항', MARKET_PROVISION],
          scope: {...(zones.length > 0 ? {zones} : {}), siteTypes: [site]},
          condition: {
            all: [
              {fact: 'SITE_TYPE', op: 'EQ', value: site},
              ...(zones.length > 0
                ? [{fact: 'ZONE' as const, op: 'IN' as const, value: zones}]
                : []),
            ],
          },
          effect: {maxHeightToDistanceRatio: decimalToFraction(times[0])},
          sourceText: pieceText(piece),
        })
      })
      return clauses.some((clause) => clause === null)
        ? unread(
            '채광높이비율',
            MARKET_PROVISION,
            '용도지역별 배수를 하나로 읽지 못함',
          )
        : (clauses as CollectedClause[])
    }

    if (FACING.test(text)) {
      const provision = '건축법 시행령 제86조제3항'
      const window =
        /다만[^.]*수평\s*거리가\s*(\d+(?:\.\d+)?)\s*미터\s*이상인\s*다세대\s*주택은[^.]*\./.exec(
          lead,
        )
      return [
        ...(window
          ? [
              make('한도', '채광창이격', provision, {
                article: `${article}${path} 단서`,
                scope: {buildingUses: ['다세대주택']},
                effect: {minDistanceM: window[1]},
                obligation: '필수',
                sourceText: window[0],
              }),
            ]
          : []),
        ...pieces.flatMap((piece): CollectedClause[] => {
          const common = {
            obligation: '필수' as const,
            sourceText: pieceText(piece),
          }
          const housing = HOUSING_HEIGHT.exec(piece.text)
          if (housing) {
            const [, base, zoneText, zoned] = housing
            const zones = zoneText.split(/\s*또는\s*/)
            return [
              make('한도', '채광높이비율', provision, {
                ...common,
                article: `${article}${piece.path}`,
                scope: {buildingUses: ['공동주택']},
                effect: {maxHeightToDistanceRatio: decimalToFraction(base)},
              }),
              make('조건부한도', '채광높이비율', provision, {
                ...common,
                article: `${article}${piece.path}`,
                scope: {buildingUses: ['공동주택'], zones},
                condition: {fact: 'ZONE', op: 'IN', value: zones},
                effect: {maxHeightToDistanceRatio: decimalToFraction(zoned)},
              }),
            ]
          }
          return splitFacing(piece).flatMap((part) => {
            const read = readFacing(part.text)
            return read
              ? read.map(({suffix, effect, condition}) =>
                  make(
                    condition ? '조건부한도' : '한도',
                    '인동거리',
                    provision,
                    {
                      ...common,
                      article: `${article}${part.path}${suffix}`,
                      effect,
                      condition,
                    },
                  ),
                )
              : [
                  make('미구조화', '인동거리', provision, {
                    ...common,
                    article: `${article}${part.path}`,
                    note: '거리 비율을 하나로 읽지 못함. 원문을 확인해야 함',
                  }),
                ]
          })
        }),
      ]
    }

    if (ACROSS_ZONES.test(text)) {
      return [
        make('적용대상', '정북일조이격', '건축법 제54조제4항', {
          note: '대지가 여러 지역·지구에 걸치는 경우의 적용 기준',
        }),
      ]
    }

    if (
      WINDOW_DISTANCE.test(text) &&
      !URBAN_BEAUTY.test(text) &&
      !/^담장/.test(text)
    ) {
      if (REFERS.test(text) && !/미터/.test(text)) {
        return [
          make('위임', '채광창이격', '건축법 시행령 제86조제3항', {
            scope: {buildingUses: ['다세대주택']},
            note: '거리를 이 조례의 다른 조·별표로 정함',
          }),
        ]
      }
      const meters = valuesOf(
        METERS,
        text.replace(/0\.5\s*(?:제곱미터|미터)/g, ''),
      )
      const times = valuesOf(TIMES, text)
      return meters.length === 1 &&
        times.length === 0 &&
        !/다만|\d\s*\/\s*\d|분의/.test(text)
        ? [
            make('한도', '채광창이격', '건축법 시행령 제86조제3항', {
              scope: {buildingUses: ['다세대주택']},
              effect: {minDistanceM: meters[0]},
              obligation: '필수',
            }),
          ]
        : unread(
            '채광창이격',
            '건축법 시행령 제86조제3항',
            '거리를 하나로 읽지 못함',
          )
    }

    if (NOT_APPLIED.test(text) || URBAN_BEAUTY.test(text)) {
      const {items} = splitItems(text)
      const live = items.filter((item) => !isDeleted(item))
      return [
        make('적용제외', '정북일조이격', '건축법 제61조제1항', {
          condition:
            live.length > 0
              ? {any: live.map((manual) => ({manual}))}
              : {manual: text},
          effect: {notApplied: ['정북일조이격']},
        }),
      ]
    }
    return unread(
      '정북일조이격',
      '건축법 제61조제1항',
      '내용의 종류를 가리지 못함',
    )
  })
}

/** 정북 구간 항 머리말의 단서('다만, 담장 … 그러하지 아니하다')를 적용제외 레코드로 읽는다. 단서가 없으면 null */
export const readTierProviso = (
  /** 구간 항(예: '제36조제1항') */
  article: string,
  paragraph: string,
): CollectedClause | null => {
  const {lead} = splitItems(stripAnnotations(paragraph))
  const proviso = /다만\s*,?.*$/.exec(lead)?.[0].trim()
  if (!proviso) return null
  const cited = citedProvisions(proviso).map(toFullProvision)
  const readable = NOT_APPLIED.test(proviso)
  return {
    article: `${article} 단서`,
    kind: readable ? '적용제외' : '미구조화',
    metric: '정북일조이격',
    delegatedBy: cited.length > 0 ? cited : ['건축법 제61조제1항'],
    scope: null,
    condition: readable ? {manual: proviso} : null,
    effect: readable ? {notApplied: ['정북일조이격']} : null,
    obligation: obligationOf(proviso),
    sourceText: proviso,
    note: null,
  }
}

const RELATED_TITLE = /일조|시장정비사업|복합형?\s*상가/

/**
 * 정북 구간을 읽은 결과에 같은 조의 나머지 항과 일조 특례 조(복합형 상가, 지역에 걸치는 대지)의 레코드를 더한다.
 * 제목에 '완화'가 있는 조는 일조 조가 아니라 높이 완화 조라 여기서 읽지 않는다.
 */
export const withSunlightClauses = (
  entry: SunlightRuleEntry,
  articles: readonly OrdinanceArticle[],
): SunlightRuleEntry => {
  if (entry.status !== 'RESOLVED') return entry
  const {rule} = entry
  const {article: tierArticle, exemption} = rule
  const label = /^제\d+조(?:의\d+)?/
  const main = label.exec(tierArticle)?.[0]
  const paragraphNo = (value: string | undefined) =>
    Number(/제(\d+)항$/.exec(value ?? '')?.[1] ?? 0)
  const clauses = articles.flatMap((item): CollectedClause[] => {
    const content = (item.조내용 ?? '').trim()
    const article = label.exec(content)?.[0]
    if (item.조문여부 === 'N' || !article) return []
    if (article === main) {
      const tierNo = paragraphNo(tierArticle)
      const proviso = readTierProviso(
        tierArticle,
        splitParagraphs(content).get(tierNo) ?? '',
      )
      return [
        ...(proviso ? [proviso] : []),
        ...readSunlightClauses(article, content, [
          tierNo,
          paragraphNo(exemption?.article),
        ]),
      ]
    }
    const title = item.조제목 ?? ''
    return RELATED_TITLE.test(title) && !/완화/.test(title)
      ? readSunlightClauses(article, content)
      : []
  })
  return {status: 'RESOLVED', rule: {...rule, clauses}}
}
