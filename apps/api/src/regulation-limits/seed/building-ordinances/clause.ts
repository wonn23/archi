/**
 * 건축조례의 층수·높이 조문을 '항·호 하나 = 레코드'로 담는 building_ordinance_clause 시드 형식과 변환 도구.
 * 수치는 10진 문자열, 비율은 분수 문자열('1/2')로 두고 이 파일에서는 계산하지 않는다.
 */
import type {RegulationRuleVerificationStatus} from '@archi/types'
import {
  citedProvisions as citedIn,
  stripAnnotations,
} from './parse-sunlight-article'
import type {SunlightRule, SunlightTier} from './sunlight-rule'

/**
 * 한도, 조건부한도(조건이 맞을 때 한도 대신 쓰는 한도), 적용제외, 적용대상,
 * 위임(다른 계획(지구단위계획 등)에 맡김), 절차, 미구조화(값을 읽지 못한 조문)
 */
export type ClauseKind =
  '한도' | '조건부한도' | '적용제외' | '적용대상' | '위임' | '절차' | '미구조화'

/** 필수(하여야 한다·적용하지 아니한다), 재량(할 수 있다·적용하지 아니할 수 있다) */
export type ClauseObligation = '필수' | '재량'

/** 조건식이 묻는 사실. 엔진이 입력에서 값을 찾지 못하면 미정으로 평가한다 */
export type ClauseFact =
  | 'BUILDING_FLOORS'
  | 'BUILDING_HEIGHT_M'
  | 'BUILDING_USE'
  | 'ZONE'
  | 'FIRST_FLOOR_LEVEL_M'
  | 'ROOF_PITCH'
  | 'ROAD_WIDTH_M'
  | 'SITE_TYPE'

export type ClauseCondition =
  | {all: ClauseCondition[]}
  | {any: ClauseCondition[]}
  | {not: ClauseCondition}
  | {
      fact: ClauseFact
      op: 'LT' | 'LTE' | 'GT' | 'GTE' | 'EQ' | 'IN'
      value: string | string[]
    }
  // 사람이 사실을 확인해야 하는 조건(예: '정북방향으로 접하는 대지의 소유자와 합의한 경우'). 엔진은 미정으로 본다
  | {manual: string}

export interface ClauseScope {
  zones?: string[]
  buildingUses?: string[]
  excludedBuildingUses?: string[]
  siteTypes?: string[]
}

export type ClauseEffect =
  /** 정북 이격 구간 */
  | {tiers: SunlightTier[]}
  /** 인접대지경계선까지 최소 거리 */
  | {minDistanceM: string}
  /** 인동거리: 기준 건축물(SELF 자기, LOWER 낮은 건축물) 높이의 비율과 최소 거리 */
  | {
      baseBuilding: 'SELF' | 'LOWER'
      heightRatio: string
      urbanHousingHeightRatio: string | null
      minDistanceM: string | null
    }
  | {maxFloors: string; minFloors?: string}
  | {minFloors: string}
  | {maxHeightM: string}
  | {minHeightM: string}
  /** 높이·층수 한도를 늘려 주는 완화. 상한 배수(분수)와 산식 중 원문에 있는 것만 둔다 */
  | {relaxation: {maxRatio: string | null; formula: string | null}}
  /** 높이 ≤ 수평거리 × 비율 */
  | {maxHeightToDistanceRatio: string}
  /** 적용하지 않는 제한 항목 */
  | {notApplied: string[]}

export interface BuildingOrdinanceClauseSeed {
  jurisdiction: string
  ordinanceTitle: string
  officialId: string
  promulgationNo: string
  effectiveFrom: string
  effectiveTo: string | null
  article: string
  kind: ClauseKind
  metric: string
  delegatedBy: string[]
  citesRepealedProvision: boolean
  scope: ClauseScope | null
  condition: ClauseCondition | null
  effect: ClauseEffect | null
  obligation: ClauseObligation
  sourceText: string
  sourceUrl: string
  verificationStatus: RegulationRuleVerificationStatus
  extractedBy: 'AI' | '수동'
  note: string | null
}

/** 조례 하나에서 읽은 조문 한 건. 관할·조례명·시행일은 조례 단위로 따로 둔다 */
export type CollectedClause = Pick<
  BuildingOrdinanceClauseSeed,
  | 'article'
  | 'kind'
  | 'metric'
  | 'delegatedBy'
  | 'scope'
  | 'condition'
  | 'effect'
  | 'obligation'
  | 'sourceText'
  | 'note'
>

/**
 * 사람이 정북 구간·면제 항을 원문과 대조한 조례 버전(자동 추출값을 원문대조로 둔다). 값은 자치법규일련번호다.
 * 조례가 개정되어 버전이 바뀌면 다시 대조할 때까지 초안이 된다
 */
export const HUMAN_CHECKED_VERSIONS: Record<string, string> = {
  '경상북도 김천시': '2098025',
  '경기도 가평군': '2124589',
  '강원특별자치도 강릉시': '2071113',
  '경상남도 거창군': '2069885',
}

/** '법 제61조제1항' → '건축법 제61조제1항', '영 제86조제1항' → '건축법 시행령 제86조제1항' */
export const toFullProvision = (provision: string) =>
  provision.replace(/^법 /, '건축법 ').replace(/^영 /, '건축법 시행령 ')

const ZONE_PATTERN = /(제[123]종)?(전용주거|일반주거|준주거|준공업)지역/g

/** 원문에 적힌 용도지역 */
export const zonesIn = (text: string) => [
  ...new Set([...text.matchAll(ZONE_PATTERN)].map(([zone]) => zone)),
]

/** '할 수 있다', '아니할 수 있다', '않을 수 있다'는 재량 */
export const obligationOf = (text: string): ClauseObligation =>
  /(?:아니할|않을|할)\s*수\s*있다/.test(text) ? '재량' : '필수'

const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? a : gcd(b, a % b))

/** 10진 문자열 배수를 분수 문자열로 바꾼다('0.6' → '3/5', '1.0' → '1/1'). 부동소수 연산을 쓰지 않는다 */
export const decimalToFraction = (decimal: string) => {
  const [whole, fraction = ''] = decimal.split('.')
  const denominator = 10n ** BigInt(fraction.length)
  const numerator = BigInt(`${whole}${fraction}`)
  const divisor = gcd(numerator, denominator)
  return `${numerator / divisor}/${denominator / divisor}`
}

/** 면제 항 문장 안에 적힌, 사람이 확인할 조건 */
const INLINE_CONDITION = /합의|동의|접하|접한|맞벽|부속건축물/

const CIRCLED_ONE = '①'.charCodeAt(0)

/** 일조 규칙 원문(구간 항 + 면제 항)에서 면제 항 원문을 떼어 낸다 */
const splitExemptionText = (rule: SunlightRule) => {
  const {sourceText, exemption} = rule
  const no = Number(/제(\d+)항$/.exec(exemption?.article ?? '')?.[1])
  const marker = `\n${String.fromCharCode(CIRCLED_ONE + no - 1)}`
  const index = exemption ? sourceText.lastIndexOf(marker) : -1
  return index < 0
    ? {limitText: sourceText, exemptionText: null}
    : {
        limitText: sourceText.slice(0, index),
        exemptionText: sourceText.slice(index + 1),
      }
}

/** 수집한 일조 규칙 하나를 한도(정북 구간)·적용제외(법 제61조제4항 면제)와 나머지 항의 레코드로 바꾼다 */
export const sunlightClauses = (
  rule: SunlightRule,
): BuildingOrdinanceClauseSeed[] => {
  const {
    jurisdiction,
    ordinanceTitle,
    officialId,
    promulgationNo,
    effectiveFrom,
    article,
    tiers,
    exemption,
    sourceUrl,
    note,
  } = rule
  const {limitText, exemptionText} = splitExemptionText(rule)
  const common = {
    jurisdiction,
    ordinanceTitle,
    officialId,
    promulgationNo,
    effectiveFrom,
    effectiveTo: null,
    metric: '정북일조이격',
    sourceUrl,
    verificationStatus:
      HUMAN_CHECKED_VERSIONS[jurisdiction] === officialId
        ? ('원문대조' as const)
        : ('초안' as const),
    extractedBy: 'AI' as const,
  }
  const zones = zonesIn(limitText)
  // 수집 뒤에 인용 형식('「건축법」 제61조')을 더 읽게 되어 원문에서 다시 뽑는다
  const cited = citedIn(stripAnnotations(limitText))
  const limit: BuildingOrdinanceClauseSeed = {
    ...common,
    article,
    kind: '한도',
    // 위임 조문을 적지 않은 구간 항(전주시)은 정북 이격의 근거인 법 제61조제1항으로 본다
    delegatedBy:
      cited.length > 0 ? cited.map(toFullProvision) : ['건축법 제61조제1항'],
    citesRepealedProvision: cited.includes('영 제86조제1항'),
    scope: zones.length > 0 ? {zones} : null,
    condition: null,
    effect: {tiers},
    obligation: '필수',
    sourceText: limitText,
    note:
      [
        note,
        cited.length === 0
          ? '원문에 위임 조문이 없어 법 제61조제1항에 따른 구간으로 봄'
          : null,
      ]
        .filter(Boolean)
        .join(' / ') || null,
  }
  const others = rule.clauses.map((clause): BuildingOrdinanceClauseSeed => ({
    ...common,
    ...clause,
    // 사람이 대조한 것은 정북 구간·면제 항뿐이다
    verificationStatus: '초안' as const,
    citesRepealedProvision:
      clause.delegatedBy.includes('건축법 시행령 제86조제1항'),
  }))
  if (!exemption) return [limit, ...others]
  const {maxFloors, maxHeightM, conditions} = exemption
  const text = exemptionText ?? ''
  // 'N층 이하로서 높이가 N미터 이하'를 함께 읽은 경우만 사실 조건으로 쓴다.
  // 하나만 읽힌 곳(영암·완도·청양)은 부속건축물 괄호 속 값이라 원문 전체를 사람 확인 조건으로 둔다
  const sized = maxFloors !== null && maxHeightM !== null
  const facts: ClauseCondition[] = [
    ...(sized
      ? [
          {
            fact: 'BUILDING_FLOORS' as const,
            op: 'LTE' as const,
            value: maxFloors,
          },
          {
            fact: 'BUILDING_HEIGHT_M' as const,
            op: 'LTE' as const,
            value: maxHeightM,
          },
        ]
      : [{manual: text}]),
    ...(sized && conditions.length > 0
      ? [
          /모두/.test(text)
            ? {all: conditions.map((manual) => ({manual}))}
            : {any: conditions.map((manual) => ({manual}))},
        ]
      : []),
    // '… 소유자와 합의한 경우'가 호가 아니라 문장 안에 있는 곳(수원 등)은 층수·높이만으로 면제하지 않는다
    ...(sized && conditions.length === 0 && INLINE_CONDITION.test(text)
      ? [{manual: text}]
      : []),
  ]
  const exemptionCited = citedIn(stripAnnotations(text)).map(toFullProvision)
  // 위임 조문을 적지 않은 면제 항(장수군 등)은 층수·높이 면제의 근거인 법 제61조제4항으로 본다
  const delegatedBy =
    exemptionCited.length > 0 ? exemptionCited : ['건축법 제61조제4항']
  const notes = [
    exemptionCited.length === 0
      ? '원문에 위임 조문이 없어 법 제61조제4항에 따른 면제로 봄'
      : null,
    sized
      ? null
      : '면제 항의 층수·높이를 원문 형식에서 읽지 못해 원문 전체를 사람 확인 조건으로 둠',
  ].filter((note): note is string => note !== null)
  return [
    limit,
    {
      ...common,
      article: exemption.article,
      kind: '적용제외',
      delegatedBy,
      citesRepealedProvision:
        exemptionCited.includes('건축법 시행령 제86조제1항'),
      scope: null,
      condition: facts.length > 0 ? {all: facts} : null,
      effect: {notApplied: ['정북일조이격']},
      obligation: obligationOf(text),
      sourceText: text,
      note: notes.length > 0 ? notes.join(' / ') : null,
    },
    ...others,
  ]
}
