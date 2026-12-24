/**
 * 정북 일조 높이제한(건축법 제61조제1항, 조례 위임분) 판정 엔진. NestJS에 의존하지 않는 순수 함수다.
 * 1) 관할 조문 고르기 2) 조건 평가(참·거짓·미정) 3) 필요 이격거리 계산 4) 설계값과 비교 5) 면제·검증 상태 반영
 * 수치는 decimal.js로 계산하고 결과는 10진 문자열로 돌려준다.
 */
import type {
  NorthSunlightEvidence,
  NorthSunlightReview,
  NorthSunlightVerdict,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import Decimal from 'decimal.js'
import type {
  ClauseCondition,
  ClauseEffect,
} from '@/regulation-limits/seed/building-ordinances/clause'
import type {SunlightTier} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'
import {governs} from '@/regulation-limits/utils/rules'
import {
  evaluateCondition,
  type Facts,
  manualConditions,
  type Truth,
} from './evaluate-condition'

/** 판정에 쓰는 조문 레코드(building_ordinance_clause 한 행) */
export interface ClauseData {
  id: string
  jurisdiction: string
  ordinanceTitle: string
  article: string
  effectiveFrom: string
  effectiveTo: string | null
  kind: string
  metric: string
  condition: ClauseCondition | null
  effect: ClauseEffect | null
  obligation: string
  citesRepealedProvision: boolean
  sourceText: string
  sourceUrl: string
  verificationStatus: RegulationRuleVerificationStatus
}

export interface NorthSunlightInput {
  /** 법정동명(예: '경상북도 김천시 평화동'). 모르면 null */
  address: string | null
  zoningDistricts: string[]
  referenceDate: string
  buildingHeightM: string
  northBoundaryDistanceM: string
  floors: string | null
  buildingUse: string | null
  clauses: ClauseData[]
}

/** 건축물 일부·부속 시설을 빼는 단서의 문구 */
const PART_EXCLUSION = /담장|부속건축물|산입하지|산입되지/

/** 원문 대조를 거쳐 판정에 바로 쓸 수 있는 검증 상태 */
const CONFIRMED_STATUSES: RegulationRuleVerificationStatus[] = [
  '원문대조',
  '승인',
]

/** 구간·조건을 읽어 판정에 쓰는 레코드 종류 */
const DECIDABLE_KINDS = ['한도', '조건부한도', '적용제외']

/** 정북 일조 높이제한을 적용하는 용도지역(법 제61조제1항) */
const RESIDENTIAL = /전용주거|일반주거/

/**
 * 법 제61조제1항 개정 구간(10m 이하 1.5m, 10m 초과 17m 이하 5m, 17m 초과 높이의 1/2).
 * 판정에는 쓰지 않고, 조례가 옛 구간이면 참고 값으로만 보여 준다(원문 대조 전 값)
 */
const AMENDED_LAW_TIERS: SunlightTier[] = [
  {
    heightFromM: null,
    heightToM: '10',
    distance: {kind: 'FIXED_M', valueM: '1.5'},
  },
  {
    heightFromM: '10',
    heightToM: '17',
    distance: {kind: 'FIXED_M', valueM: '5'},
  },
  {
    heightFromM: '17',
    heightToM: null,
    distance: {kind: 'HEIGHT_RATIO', ratio: '1/2'},
  },
]

const fraction = (ratio: string) => {
  const [numerator, denominator = '1'] = ratio.split('/')
  return new Decimal(numerator).div(denominator)
}

/** 소수 끝의 0을 지운 문자열(예: 7.00 → '7') */
const toText = (value: Decimal) => value.toDecimalPlaces(3).toString()

const tierSentence = ({heightFromM, heightToM, distance}: SunlightTier) => {
  const range =
    heightFromM === null && heightToM === null
      ? '건축물 각 부분'
      : heightFromM === null
        ? `높이 ${heightToM}m 이하 부분`
        : heightToM === null
          ? `높이 ${heightFromM}m 초과 부분`
          : `높이 ${heightFromM}m 초과 ${heightToM}m 이하 부분`
  const value =
    distance.kind === 'FIXED_M'
      ? `${distance.valueM}m 이상`
      : `높이의 ${distance.ratio} 이상`
  return `${range}: ${value}`
}

/**
 * 최고 높이 H인 건축물이 정북 경계에서 띄어야 하는 거리. 각 부분이 그 높이의 구간 거리를 만족해야 하므로
 * H에 걸치는 구간마다 그 구간의 가장 높은 부분으로 계산하고 가장 큰 값을 쓴다.
 */
export const requiredDistance = (tiers: SunlightTier[], heightM: string) => {
  const height = new Decimal(heightM)
  const candidates = tiers
    .filter(({heightFromM}) => height.gt(heightFromM ?? '0'))
    .map(({heightToM, distance}) => {
      const top = heightToM === null ? height : Decimal.min(height, heightToM)
      if (distance.kind === 'FIXED_M') {
        return {
          value: new Decimal(distance.valueM),
          formula: `${distance.valueM}m(고정)`,
        }
      }
      const value = top.mul(fraction(distance.ratio))
      return {
        value,
        formula: `${toText(top)}m × ${distance.ratio} = ${toText(value)}m`,
      }
    })
  return candidates.reduce(
    (max, item) => (item.value.gt(max.value) ? item : max),
    {value: new Decimal(0), formula: '0m'},
  )
}

/** 실제 이격거리 d에서 지을 수 있는 최고 높이. 위로 제한이 없으면 null */
export const maxHeightAt = (tiers: SunlightTier[], distanceM: string) => {
  const distance = new Decimal(distanceM)
  let allowed = new Decimal(0)
  for (const {heightFromM, heightToM, distance: rule} of tiers) {
    const lower = new Decimal(heightFromM ?? '0')
    const cap =
      rule.kind === 'FIXED_M'
        ? distance.gte(rule.valueM)
          ? null
          : lower
        : distance.div(fraction(rule.ratio))
    if (cap !== null && cap.lte(lower)) return toText(allowed)
    if (heightToM === null) return cap === null ? null : toText(cap)
    if (cap !== null && cap.lt(heightToM)) return toText(cap)
    allowed = new Decimal(heightToM)
  }
  return toText(allowed)
}

const compare = (tiers: SunlightTier[], input: NorthSunlightInput) => {
  const {buildingHeightM, northBoundaryDistanceM} = input
  const required = requiredDistance(tiers, buildingHeightM)
  const verdict: NorthSunlightVerdict = new Decimal(northBoundaryDistanceM).gte(
    required.value,
  )
    ? 'COMPLIANT'
    : 'NON_COMPLIANT'
  return {verdict, required}
}

const tiersOf = (clause: ClauseData) =>
  (clause.effect as {tiers?: SunlightTier[]} | null)?.tiers ?? []

const VERDICT_LABEL: Record<NorthSunlightVerdict, string> = {
  COMPLIANT: '적합',
  NON_COMPLIANT: '부적합',
  NEEDS_REVIEW: '검토필요',
  NOT_APPLICABLE: '해당없음',
}

const TRUTH_TO_APPLICABILITY = {
  TRUE: 'APPLIES',
  FALSE: 'NOT_APPLICABLE',
  UNKNOWN: 'UNKNOWN',
} as const

export const reviewNorthSunlight = (
  input: NorthSunlightInput,
): NorthSunlightReview => {
  const {
    address,
    zoningDistricts,
    referenceDate,
    buildingHeightM,
    northBoundaryDistanceM,
    floors,
    buildingUse,
    clauses,
  } = input
  const base = {
    referenceDate,
    zoningDistricts,
    buildingHeightM,
    actualDistanceM: northBoundaryDistanceM,
  }
  const empty = (
    verdict: NorthSunlightVerdict,
    reasons: string[],
    jurisdiction: string | null = null,
  ): NorthSunlightReview => ({
    ...base,
    verdict,
    provisionalVerdict: null,
    jurisdiction,
    requiredDistanceM: null,
    maxHeightAtDistanceM: null,
    evidence: [],
    reasons,
    notices: [],
  })

  // 1) 용도지역: 전용·일반주거지역에만 적용한다
  if (zoningDistricts.length === 0) {
    return empty('NEEDS_REVIEW', [
      '대지의 용도지역을 알 수 없어 적용 여부를 판단하지 못했습니다',
    ])
  }
  const residential = zoningDistricts.filter((zone) => RESIDENTIAL.test(zone))
  if (residential.length === 0) {
    return empty('NOT_APPLICABLE', [
      `용도지역(${zoningDistricts.join(', ')})이 전용주거지역·일반주거지역이 아니어서 정북 일조 높이제한(법 제61조제1항)을 적용하지 않습니다`,
    ])
  }
  const reasons: string[] = []
  if (residential.length !== zoningDistricts.length) {
    reasons.push(
      `용도지역이 둘 이상(${zoningDistricts.join(', ')})입니다. 주거지역에 놓인 부분 기준으로 계산했습니다`,
    )
  }
  if (!address) {
    return empty('NEEDS_REVIEW', [
      '법정동명을 몰라 관할 건축조례를 고르지 못했습니다',
    ])
  }

  // 2) 관할 조문: 기준일에 시행 중이고 대지를 관할하는 것 중 가장 좁은 지자체의 최신 시행본
  const effective = clauses.filter(
    ({metric, jurisdiction, effectiveFrom, effectiveTo, verificationStatus}) =>
      metric === '정북일조이격' &&
      verificationStatus !== '폐기' &&
      governs(jurisdiction, address) &&
      effectiveFrom <= referenceDate &&
      (effectiveTo === null || referenceDate <= effectiveTo),
  )
  const jurisdiction =
    effective
      .map((clause) => clause.jurisdiction)
      .sort((a, b) => b.length - a.length)[0] ?? null
  const latest = effective
    .filter((clause) => clause.jurisdiction === jurisdiction)
    .map((clause) => clause.effectiveFrom)
    .sort()
    .at(-1)
  const selected = effective.filter(
    (clause) =>
      clause.jurisdiction === jurisdiction && clause.effectiveFrom === latest,
  )
  const limit = selected.find(({kind}) => kind === '한도')
  if (!limit) {
    return empty(
      'NEEDS_REVIEW',
      [
        ...reasons,
        '관할 건축조례의 정북 일조 조문이 규칙 테이블에 없습니다. 조례 원문을 직접 확인해야 합니다',
      ],
      jurisdiction,
    )
  }

  // 3) 조건 평가에 쓸 사실
  const facts: Facts = {
    BUILDING_HEIGHT_M: buildingHeightM,
    ZONE: zoningDistricts,
    ...(floors ? {BUILDING_FLOORS: floors} : {}),
    ...(buildingUse ? {BUILDING_USE: buildingUse} : {}),
  }
  const evaluated = selected.map((clause) => ({
    clause,
    truth:
      clause.kind === '한도'
        ? ('TRUE' as Truth)
        : evaluateCondition(clause.condition, facts),
  }))

  // 4) 구간: 조건이 참인 조건부한도 중 가장 엄격한 것이 한도를 대신하고, 미정인 조건부한도는 따로 계산해 둔다
  const alternatives = evaluated.filter(
    ({clause}) => clause.kind === '조건부한도',
  )
  const strictest = (items: ClauseData[]) =>
    items.reduce((best, item) =>
      requiredDistance(tiersOf(item), buildingHeightM).value.gt(
        requiredDistance(tiersOf(best), buildingHeightM).value,
      )
        ? item
        : best,
    )
  const trueAlternatives = alternatives
    .filter(({truth}) => truth === 'TRUE')
    .map(({clause}) => clause)
  const governing =
    trueAlternatives.length > 0 ? strictest(trueAlternatives) : limit
  const unknownAlternatives = alternatives
    .filter(({truth}) => truth === 'UNKNOWN')
    .map(({clause}) => clause)
  const main = compare(tiersOf(governing), input)
  const scenarios = unknownAlternatives.map((clause) => ({
    clause,
    ...compare(tiersOf(clause), input),
  }))
  let verdict: NorthSunlightVerdict = main.verdict
  for (const scenario of scenarios) {
    if (scenario.verdict !== main.verdict) {
      verdict = 'NEEDS_REVIEW'
      reasons.push(
        `${scenario.clause.article}의 조건(${manualConditions(scenario.clause.condition).join(', ') || '사실 확인 필요'})에 해당하면 ${VERDICT_LABEL[scenario.verdict]}, 아니면 ${VERDICT_LABEL[main.verdict]}입니다. 조건 충족 여부를 확인해야 합니다`,
      )
    }
  }

  // 5) 면제: 필수이고 참이면 해당없음. 부적합일 때 면제가 미정이거나 재량이면 검토필요
  // 담장·부속건축물·높이 미산입 부분처럼 건축물의 일부·부속 시설을 빼는 단서는 주된 건축물 판정을 바꾸지 않는다
  const isPartExclusion = (clause: ClauseData) => {
    const manuals = manualConditions(clause.condition)
    return (
      manuals.length > 0 && manuals.every((text) => PART_EXCLUSION.test(text))
    )
  }
  const partExclusions = evaluated.filter(
    ({clause}) => clause.kind === '적용제외' && isPartExclusion(clause),
  )
  const exemptions = evaluated.filter(
    ({clause}) => clause.kind === '적용제외' && !isPartExclusion(clause),
  )
  const certainExemption = exemptions.find(
    ({clause, truth}) => truth === 'TRUE' && clause.obligation === '필수',
  )
  if (certainExemption) {
    verdict = 'NOT_APPLICABLE'
    reasons.push(
      `${certainExemption.clause.article}에 따라 정북 일조 높이제한을 적용하지 않습니다`,
    )
  } else if (verdict === 'NON_COMPLIANT') {
    for (const {clause, truth} of exemptions) {
      if (truth === 'FALSE') continue
      verdict = 'NEEDS_REVIEW'
      reasons.push(
        truth === 'TRUE'
          ? `${clause.article}에 따라 허가권자가 적용하지 않을 수 있습니다(재량). 면제 여부를 확인해야 합니다`
          : `${clause.article}의 면제 조건(${manualConditions(clause.condition).join(', ') || '층수 등 설계값'})에 해당하면 적용하지 않을 수 있습니다. 확인해야 합니다`,
      )
    }
  }

  // 6) 검증 상태: 판정에 쓴 근거가 원문 대조 전(초안)이면 확정하지 않는다
  const used = [governing, ...unknownAlternatives]
  let provisionalVerdict: NorthSunlightVerdict | null = null
  if (
    verdict !== 'NOT_APPLICABLE' &&
    used.some(
      ({verificationStatus}) =>
        !CONFIRMED_STATUSES.includes(verificationStatus),
    )
  ) {
    provisionalVerdict = verdict
    verdict = 'NEEDS_REVIEW'
    reasons.push(
      `근거 조문이 자동 추출값(원문 대조 전)이라 확정하지 않았습니다. 이 값으로 계산한 잠정 판정은 ${VERDICT_LABEL[provisionalVerdict]}입니다`,
    )
  }

  const evidence: NorthSunlightEvidence[] = evaluated.map((item) => {
    const {clause} = item
    // 값·조건을 구조화하지 못한 조문은 조건식이 없어도 적용된다고 보지 않는다
    const unread = !DECIDABLE_KINDS.includes(clause.kind)
    const truth: Truth = unread ? 'UNKNOWN' : item.truth
    const tiers = tiersOf(clause)
    const counted =
      clause.kind !== '적용제외' && truth !== 'FALSE' && tiers.length > 0
    return {
      clauseId: clause.id,
      kind: clause.kind,
      jurisdiction: clause.jurisdiction,
      ordinanceTitle: clause.ordinanceTitle,
      article: clause.article,
      effectiveFrom: clause.effectiveFrom,
      sourceText: clause.sourceText,
      sourceUrl: clause.sourceUrl,
      verificationStatus: clause.verificationStatus,
      obligation: clause.obligation,
      applicability:
        clause.kind === '한도' && clause !== governing
          ? 'NOT_APPLICABLE'
          : TRUTH_TO_APPLICABILITY[truth],
      applicabilityReason:
        clause.kind === '한도'
          ? clause === governing
            ? '대지가 주거지역이라 적용합니다'
            : '조건부 구간(조건부한도)이 대신 적용됩니다'
          : unread
            ? '자동으로 판정하지 않는 조문입니다. 원문을 확인해야 합니다'
            : truth === 'TRUE'
              ? clause.kind === '적용제외'
                ? '면제 조건에 해당합니다'
                : '조건에 해당해 이 구간을 적용합니다'
              : truth === 'FALSE'
                ? '조건에 해당하지 않습니다'
                : `사실 확인이 필요합니다: ${manualConditions(clause.condition).join(', ') || '입력하지 않은 설계값'}`,
      criteria: tiers.map(tierSentence),
      calculation: counted
        ? `${requiredDistance(tiers, buildingHeightM).formula} → 필요 ${toText(requiredDistance(tiers, buildingHeightM).value)}m, 실제 ${northBoundaryDistanceM}m`
        : null,
    }
  })

  const notices: string[] = partExclusions.map(
    ({clause}) =>
      `${clause.article}: 담장·부속건축물 등은 정북 일조 높이제한을 적용하지 않습니다(이 판정은 주된 건축물 기준)`,
  )
  for (const clause of selected) {
    if (clause.kind === '미구조화') {
      notices.push(
        `${clause.article}은 자동으로 읽지 못했습니다. 이 판정에 반영하지 않았으니 원문을 확인하세요`,
      )
    }
  }
  if (limit.citesRepealedProvision) {
    notices.push(
      `${limit.ordinanceTitle} ${limit.article}는 2026-11-10 삭제된 건축법 시행령 제86조제1항을 인용합니다. 조례 개정 여부를 확인하세요`,
    )
  }
  if (tiersOf(limit).length === 2) {
    const amended = requiredDistance(AMENDED_LAW_TIERS, buildingHeightM)
    notices.push(
      `참고: 개정 건축법 제61조제1항 구간(10m 이하 1.5m, 10~17m 5m, 17m 초과 높이의 1/2)으로 계산하면 필요 이격거리는 ${toText(amended.value)}m입니다(판정에는 쓰지 않음)`,
    )
  }

  return {
    ...base,
    verdict,
    provisionalVerdict,
    jurisdiction,
    requiredDistanceM: toText(main.required.value),
    maxHeightAtDistanceM: maxHeightAt(
      tiersOf(governing),
      northBoundaryDistanceM,
    ),
    evidence,
    reasons,
    notices,
  }
}
