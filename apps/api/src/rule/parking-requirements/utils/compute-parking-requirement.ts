/** 규칙 데이터로 부설주차장 최소 대수를 산출한다. 지역 이름과 수치는 규칙에만 있다. */
import type {ParkingRequirement, ParkingRequirementEvidence} from '@archi/types'
import Decimal from 'decimal.js'
import {uniq} from 'lodash'
import {
  classifyUse,
  narrowerUses,
  type UsePath,
} from '@/common/utils/building-uses'
import {
  governs,
  NATIONAL_JURISDICTION,
} from '@/rule/regulation-limits/utils/rules'
import {neighborhoodReason} from './neighborhood-reason'
import {appliesToRegion} from './parking-region'
import {
  OTHER_USES,
  type AreaBand,
  type ParkingRuleData,
  type ReviewCondition,
} from './rules'

export interface ParkingRequirementInput {
  /** 법정동명(예: '경기도 수원시 장안구 파장동'). 모르면 null */
  address: string | null
  /** 대지에 걸친 용도지역 */
  zoningDistricts: string[]
  /** 도시지역이나 지구단위계획구역에 걸치는지 */
  inUrbanOrPlannedArea: boolean
  buildingUse: string
  facilityAreaSqm: string
  referenceDate: string
}

interface Computed {
  spaces: number | null
  rawSpaces: string | null
  calculation: string | null
}

const fraction = (value: string): Decimal => {
  const [numerator, denominator = '1'] = value.split('/')
  return new Decimal(numerator!).div(denominator)
}

const bandExpression = (area: Decimal, band: AreaBand): string => {
  const {overSqm, baseSpaces, sqmPerSpace} = band
  const base = baseSpaces.includes('/')
    ? `${baseSpaces.replace('/', '㎡ ÷ ')}㎡`
    : `${baseSpaces}대`
  if (sqmPerSpace === null) return base
  if (fraction(baseSpaces).isZero() && Number(overSqm) === 0) {
    return `${area}㎡ ÷ ${sqmPerSpace}㎡`
  }
  return `${base} + (${area}㎡ − ${overSqm}㎡) ÷ ${sqmPerSpace}㎡`
}

const inBand = (area: Decimal, {overSqm, inclusive}: AreaBand): boolean =>
  inclusive ? area.gte(overSqm) : area.gt(overSqm)

/** 정수 대수와 끝수를 처리한 방법 */
const roundSpaces = (
  raw: Decimal,
  roundUp: boolean,
): {spaces: number; rounding: string} => {
  if (roundUp) {
    return {
      spaces: raw.ceil().toNumber(),
      rounding: raw.isInteger() ? '' : ' (소수점 이하는 1대로 봄)',
    }
  }
  if (raw.lt(1)) return {spaces: 0, rounding: ' (총 1대 미만은 0대)'}
  return {
    spaces: raw.toDecimalPlaces(0, Decimal.ROUND_HALF_UP).toNumber(),
    rounding: raw.isInteger()
      ? ''
      : ' (소수점 이하 0.5 이상은 1대, 미만은 버림)',
  }
}

/**
 * 소수점 이하가 0.5 이상이면 1대로 보고, 총 대수가 1대 미만이면 0대로 본다(시행령 별표 1 비고 제6호).
 * 조례가 끝수를 모두 1대로 보면(roundUp) 올린다.
 * 한 용도만 계산하므로 복합용도의 소수점 첫째 자리 합산(비고 제4호)은 다루지 않는다.
 */
const compute = (rule: ParkingRuleData, areaSqm: string): Computed => {
  const {formula} = rule
  if (formula.kind === '별도기준') {
    return {spaces: null, rawSpaces: null, calculation: null}
  }
  if (formula.kind === '면제') {
    return {
      spaces: 0,
      rawSpaces: '0',
      calculation: '부설주차장을 설치하지 않을 수 있는 시설물: 0대',
    }
  }
  const area = new Decimal(areaSqm)
  const {bands, multiplier, roundUp = false} = formula
  const band = bands.findLast((item) => inBand(area, item))
  if (!band) {
    const {overSqm, inclusive} = bands[0]!
    return {
      spaces: 0,
      rawSpaces: '0',
      calculation: `${area}㎡는 설치기준이 시작되는 ${overSqm}㎡${inclusive ? '에 못 미침' : '를 넘지 않음'}: 0대`,
    }
  }
  const raw = fraction(band.baseSpaces)
    .plus(
      band.sqmPerSpace === null
        ? 0
        : area.minus(band.overSqm).div(band.sqmPerSpace),
    )
    .times(fraction(multiplier ?? '1'))
  const expression = multiplier
    ? `(${bandExpression(area, band)}) × ${multiplier}`
    : bandExpression(area, band)
  const {spaces, rounding} = roundSpaces(raw, roundUp)
  return {
    spaces,
    rawSpaces: raw.toString(),
    calculation: `${expression} = ${raw} → ${spaces}대${rounding}`,
  }
}

// 초안을 쓸지는 규칙을 읽을 때(usableRuleStatuses) 정한다
const isUsable = (rule: ParkingRuleData, date: string): boolean =>
  rule.verificationStatus !== '폐기' &&
  rule.effectiveFrom <= date &&
  (rule.effectiveTo === null || date <= rule.effectiveTo)

/** 대지를 관할하는 조례 규칙. 관할이 겹치면 더 좁은 지자체의 것만 남긴다. */
const ordinanceRules = (
  rules: ParkingRuleData[],
  input: ParkingRequirementInput,
): ParkingRuleData[] => {
  const {address} = input
  if (address === null) return []
  const governing = rules.filter(
    ({authorityLevel, jurisdiction}) =>
      authorityLevel === '조례' && governs(jurisdiction, address),
  )
  const narrowest = Math.max(
    0,
    ...governing.map((rule) => rule.jurisdiction.length),
  )
  return governing.filter(
    ({jurisdiction, region}) =>
      jurisdiction.length === narrowest &&
      appliesToRegion(region, {...input, address}),
  )
}

/** 가장 구체적인 이름부터 찾고, 없으면 '그 밖의 건축물'을 쓴다. */
const findRule = (
  rules: ParkingRuleData[],
  path: UsePath,
): ParkingRuleData | undefined => {
  for (const [index, use] of path.entries()) {
    const narrower = path.slice(0, index + 1)
    const rule = rules.find(
      ({uses, excludedUses}) =>
        uses.includes(use) &&
        !narrower.some((name) => excludedUses.includes(name)),
    )
    if (rule) return rule
  }
  return rules.find(({uses}) => uses.includes(OTHER_USES))
}

const matches = (
  condition: ReviewCondition,
  path: UsePath,
  input: ParkingRequirementInput,
): boolean => {
  const {uses, exceptUses, addressPrefixes, zones, belowSqm, fromSqm} =
    condition
  const {address, zoningDistricts, facilityAreaSqm} = input
  return (
    (!uses || path.some((use) => uses.includes(use))) &&
    (!exceptUses || !path.some((use) => exceptUses.includes(use))) &&
    (!addressPrefixes ||
      addressPrefixes.some((prefix) => address?.startsWith(prefix))) &&
    (!zones || zoningDistricts.some((zone) => zones.includes(zone))) &&
    (!belowSqm || new Decimal(facilityAreaSqm).lt(belowSqm)) &&
    (!fromSqm || new Decimal(facilityAreaSqm).gte(fromSqm))
  )
}

/** 법 제19조제1항: 도시지역·지구단위계획구역·조례로 정하는 관리지역에만 설치 의무가 있다. */
const areaReason = (
  input: ParkingRequirementInput,
  managementZones: string[],
): string | null => {
  const {inUrbanOrPlannedArea, zoningDistricts} = input
  if (inUrbanOrPlannedArea) return null
  if (zoningDistricts.length === 0) {
    return '용도지역을 확인하지 못했습니다. 부설주차장 설치대상 지역인지 확인해야 합니다(주차장법 제19조제1항).'
  }
  if (zoningDistricts.every((zone) => managementZones.includes(zone)))
    return null
  return `${zoningDistricts.join(', ')}입니다. 도시지역·지구단위계획구역·조례로 정하는 관리지역이 아니면 설치 의무가 없을 수 있습니다(주차장법 제19조제1항).`
}

const toEvidence = (
  rule: ParkingRuleData,
  areaSqm: string,
): ParkingRequirementEvidence => ({
  ruleId: rule.id,
  authorityLevel: rule.authorityLevel,
  jurisdiction: rule.jurisdiction,
  sourceTitle: rule.sourceTitle,
  sourceArticle: rule.sourceArticle,
  sourceUrl: rule.sourceUrl,
  facilityText: rule.facilityText,
  criteriaText: rule.criteriaText,
  effectiveFrom: rule.effectiveFrom,
  effectiveTo: rule.effectiveTo,
  verificationStatus: rule.verificationStatus,
  ...(rule.blocked
    ? {spaces: null, rawSpaces: null, calculation: null}
    : compute(rule, areaSqm)),
})

interface Selection {
  /** 적용할 규칙 묶음. 관할 조례가 없으면 시행령 */
  rules: ParkingRuleData[]
  decrees: ParkingRuleData[]
  /** 조례를 고른 관할. 없으면 null */
  jurisdiction: string | null
}

const selectRules = (
  allRules: ParkingRuleData[],
  input: ParkingRequirementInput,
): Selection => {
  const {referenceDate} = input
  const usable = allRules.filter((rule) => isUsable(rule, referenceDate))
  const decrees = usable.filter(
    ({authorityLevel, jurisdiction}) =>
      authorityLevel === '시행령' && jurisdiction === NATIONAL_JURISDICTION,
  )
  const ordinances = ordinanceRules(usable, input)
  return {
    rules: ordinances.length > 0 ? ordinances : decrees,
    decrees,
    jurisdiction: ordinances[0]?.jurisdiction ?? null,
  }
}

const missingOrdinanceReason = ({
  address,
  referenceDate,
}: ParkingRequirementInput): string =>
  address === null
    ? '대지의 법정동을 확인하지 못해 관할 조례를 고르지 못했습니다. 시행령 기준은 참고값입니다.'
    : `기준일(${referenceDate})에 시행 중인 관할 주차장 조례가 규칙 테이블에 없습니다. 시행령 기준은 참고값이며, 조례가 이를 강화하거나 완화할 수 있습니다(주차장법 시행령 제6조).`

/** 고른 분류 안에 다른 기준을 쓰는 세부 용도가 있으면 그 안내. 없으면 null */
const narrowerUseMessage = (
  rule: ParkingRuleData,
  rules: ParkingRuleData[],
  path: UsePath,
): string | null => {
  const names = uniq(
    narrowerUses(path[0]!)
      .filter((narrower) => findRule(rules, narrower)?.id !== rule.id)
      .map(([name]) => name!),
  )
  return names.length > 0
    ? `${names.join(', ')}에는 다른 기준이 적용됩니다.`
    : null
}

/** 대지가 두 구역에 걸쳐 같은 용도의 다른 기준도 맞으면 그 안내. 없으면 null */
const otherRegionMessage = (
  rule: ParkingRuleData,
  rules: ParkingRuleData[],
): string | null => {
  if (rule.region === '전체') return null
  const others = rules.filter(
    ({region, uses}) =>
      region !== rule.region &&
      region !== '전체' &&
      uses.some((use) => rule.uses.includes(use)),
  )
  return others.length > 0
    ? `조례가 구역(${uniq([rule, ...others].map(({region}) => region)).join(', ')})마다 기준을 달리 정하는데 대지가 어느 구역인지 하나로 정하지 못했습니다. ${rule.region} 기준으로 계산했습니다.`
    : null
}

/** 고른 규칙을 확정할 수 없는 사유와 참고 안내 */
const reviewRule = (
  rule: ParkingRuleData,
  rules: ParkingRuleData[],
  path: UsePath,
  input: ParkingRequirementInput,
): {reasons: string[]; notices: string[]} => {
  const {formula, uses, reviewConditions, managementZones} = rule
  const narrower = narrowerUseMessage(rule, rules, path)
  // 이 분류를 직접 적은 호가 없거나 면제이면, 세부 용도를 모르는 채로 확정하지 않는다.
  const unsure = uses.includes(OTHER_USES) || formula.kind === '면제'
  return {
    reasons: [
      formula.kind === '별도기준' ? formula.note : null,
      unsure ? narrower : null,
      otherRegionMessage(rule, rules),
      neighborhoodReason(path, input.facilityAreaSqm),
      ...reviewConditions
        .filter((condition) => matches(condition, path, input))
        .map(({note}) => note),
      areaReason(input, managementZones),
    ].filter((reason) => reason !== null),
    notices: narrower && !unsure ? [narrower] : [],
  }
}

const reviewUse = (
  rule: ParkingRuleData | undefined,
  rules: ParkingRuleData[],
  path: UsePath | null,
  input: ParkingRequirementInput,
): {reasons: string[]; notices: string[]} => {
  const {buildingUse, facilityAreaSqm} = input
  if (!path) {
    return {
      reasons: [
        `'${buildingUse}'(시설면적 ${facilityAreaSqm}㎡)이 건축법 시행령 별표 1의 어느 용도인지 정하지 못했습니다.`,
      ],
      notices: [],
    }
  }
  if (!rule) {
    return {
      reasons: ['이 용도에 적용할 설치기준이 규칙 테이블에 없습니다.'],
      notices: [],
    }
  }
  return reviewRule(rule, rules, path, input)
}

export const computeParkingRequirement = (
  input: ParkingRequirementInput,
  allRules: ParkingRuleData[],
): ParkingRequirement => {
  const {address, buildingUse, facilityAreaSqm, referenceDate} = input
  const {rules, decrees, jurisdiction} = selectRules(allRules, input)
  const path = classifyUse(buildingUse, facilityAreaSqm)
  const rule = path ? findRule(rules, path) : undefined
  const decree = path ? findRule(decrees, path) : undefined
  const review = reviewUse(rule, rules, path, input)
  // 아직 세부 용도가 정해지지 않았으면 그 용도에 우선하는 미결 규칙도 함께 본다.
  const paths = path ? [path, ...narrowerUses(path[0]!)] : []
  const alternatives = rules.filter(
    (item) =>
      item.reviewReasons?.length &&
      paths.some((candidate) => findRule([item, ...rules], candidate) === item),
  )
  const blocked = alternatives.some(({blocked}) => blocked)
  const reasons = [
    ...(jurisdiction === null ? [missingOrdinanceReason(input)] : []),
    ...uniq(alternatives.flatMap(({reviewReasons}) => reviewReasons ?? [])),
    ...review.reasons,
  ]
  const evidence = uniq([rule, decree])
    .filter((item) => item !== undefined)
    .map((item) => toEvidence(item, facilityAreaSqm))
  const [basis] = rule && !blocked ? evidence : []
  return {
    status: reasons.length > 0 ? '확인필요' : '확정',
    minSpaces: basis?.spaces ?? null,
    rawSpaces: basis?.rawSpaces ?? null,
    calculation: basis?.calculation ?? null,
    basisLevel: rule?.authorityLevel ?? null,
    jurisdiction,
    address,
    buildingUse,
    facilityAreaSqm,
    referenceDate,
    evidence,
    reasons,
    notices: review.notices,
  }
}
