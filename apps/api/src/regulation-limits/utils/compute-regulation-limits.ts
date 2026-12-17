/**
 * 대지 정보만으로 건폐율·용적률 법정 한도를 산출한다. 설계안과의 적합 판정은 하지 않는다.
 * 같은 입력 + 같은 규칙 → 같은 결과(결정론적). AI를 부르지 않는다.
 */
import type {
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationMetricLimit,
  RegulationZoneLimit,
} from '@archi/types'
import Decimal from 'decimal.js'
import {
  applicableRules,
  type RegulationLimitRuleData,
  type RuleConditionFlag,
} from './rules'
import type {SiteContext} from './site-context'

export const ENGINE_VERSION = 'regulation-limits/1.0.0'

const METRICS: RegulationLimitMetric[] = [
  'BUILDING_COVERAGE',
  'FLOOR_AREA_RATIO',
]

const SEVERITY: Record<RegulationLimitStatus, number> = {
  CONFIRMED: 0,
  NEEDS_REVIEW: 1,
  MANUAL_REVIEW: 2,
  UNDETERMINABLE: 3,
}

/** 가장 무거운 상태. 하나라도 검토필요면 전체도 검토필요다. */
export const worstStatus = (
  statuses: RegulationLimitStatus[],
): RegulationLimitStatus =>
  statuses.reduce<RegulationLimitStatus>(
    (worst, status) => (SEVERITY[status] > SEVERITY[worst] ? status : worst),
    'CONFIRMED',
  )

const toBasis = (rule: RegulationLimitRuleData): RegulationLimitBasis => ({
  ruleId: rule.id,
  authorityLevel: rule.authorityLevel,
  sourceTitle: rule.sourceTitle,
  sourceArticle: rule.sourceArticle,
  sourceUrl: rule.sourceUrl,
  sourceText: rule.sourceText,
  effectiveFrom: rule.effectiveFrom,
  maxPercent: rule.maxPercent,
  minPercent: rule.minPercent,
  verificationStatus: rule.verificationStatus,
})

/** 단서 조건별로 대지가 해당하는지(판별할 수 없으면 null)와 검토 사유. */
const CONDITIONS: Record<
  RuleConditionFlag,
  {
    applies: (site: SiteContext) => boolean | null
    reason: (rule: RegulationLimitRuleData) => string
  }
> = {
  GROWTH_MANAGEMENT_PLAN_AREA: {
    applies: (site) => site.inGrowthManagementPlanArea,
    reason: (rule) =>
      `성장관리계획구역에 해당합니다. ${rule.sourceArticle} 단서(${rule.conditionNote})와 성장관리계획을 확인해야 합니다.`,
  },
  SEOUL_DOWNTOWN: {
    applies: () => null,
    reason: (rule) =>
      `서울도심 여부를 대지 정보로 판별하지 못했습니다. ${rule.sourceArticle} 단서(${rule.conditionNote})에 해당하는지 확인해야 합니다.`,
  },
  BUILDING_USE: {
    applies: () => null,
    reason: (rule) =>
      `건축물 용도에 따라 수치가 달라집니다. ${rule.sourceArticle} 단서(${rule.conditionNote})를 설계안 용도로 확인해야 합니다.`,
  },
  SITE_AREA: {
    applies: () => null,
    reason: (rule) =>
      `대지면적에 따라 수치가 달라집니다. ${rule.sourceArticle} 단서(${rule.conditionNote})를 확인해야 합니다.`,
  },
  SEJONG_RELEASED_AREA: {
    applies: () => null,
    reason: (rule) =>
      `행정중심복합도시 해제지역 여부를 대지 정보로 판별하지 못했습니다. ${rule.sourceArticle} 단서(${rule.conditionNote})에 해당하는지 확인해야 합니다.`,
  },
}

/** 용도지역 하나의 한도. 조례는 시행령 범위 안에서 정해지므로 범위를 확인한 뒤 둘 중 작은(엄격한) 값을 쓴다. */
const zoneLimit = (
  metric: RegulationLimitMetric,
  zoningDistrictName: string,
  site: SiteContext,
  rules: RegulationLimitRuleData[],
): RegulationZoneLimit => {
  const found = applicableRules(rules, {
    metric,
    zoningDistrict: zoningDistrictName,
    address: site.address,
    referenceDate: site.referenceDate,
  })
  const decrees = found.filter((rule) => rule.authorityLevel === 'DECREE')
  const ordinances = found.filter((rule) => rule.authorityLevel === 'ORDINANCE')
  const basis = [...decrees, ...ordinances].map(toBasis)
  const result = (
    status: RegulationLimitStatus,
    limitPercent: string | null,
    reasons: string[],
    isReferenceOnly = false,
  ): RegulationZoneLimit => ({
    zoningDistrictName,
    status,
    limitPercent,
    isReferenceOnly,
    basis,
    reasons,
  })

  if (decrees.length > 1 || ordinances.length > 1) {
    return result('MANUAL_REVIEW', null, [
      '기준일에 시행 중인 같은 단계의 규칙이 둘 이상입니다. 규칙 데이터를 확인해야 합니다.',
    ])
  }
  const [decree] = decrees
  if (!decree) {
    return result('NEEDS_REVIEW', null, [
      `기준일(${site.referenceDate})에 시행 중인 시행령 규칙이 없습니다. 규칙이 없다고 제한이 없는 것은 아닙니다.`,
    ])
  }
  const decreeMax = new Decimal(decree.maxPercent)
  const [ordinance] = ordinances
  if (!ordinance) {
    return result(
      'NEEDS_REVIEW',
      decreeMax.toString(),
      [
        `${site.address ?? '대지 주소를 알 수 없어'}${site.address ? '를 관할하는 ' : ' '}도시·군계획조례 규칙이 없어 확정하지 못했습니다. 시행령 상한 ${decreeMax}%는 참고값입니다.`,
      ],
      true,
    )
  }

  const ordinanceMax = new Decimal(ordinance.maxPercent)
  const decreeMin =
    decree.minPercent === null ? null : new Decimal(decree.minPercent)
  if (ordinanceMax.gt(decreeMax) || (decreeMin && ordinanceMax.lt(decreeMin))) {
    const range = decreeMin
      ? `${decreeMin}~${decreeMax}%`
      : `${decreeMax}% 이하`
    return result('MANUAL_REVIEW', null, [
      `조례 수치 ${ordinanceMax}%가 시행령 위임 범위(${range})를 벗어납니다. 특례·위임관계를 확인해야 합니다.`,
    ])
  }

  const limit = Decimal.min(decreeMax, ordinanceMax).toString()
  const reasons = [decree, ordinance].flatMap((rule) => {
    const condition = rule.conditionFlag && CONDITIONS[rule.conditionFlag]
    return condition && condition.applies(site) !== false
      ? [condition.reason(rule)]
      : []
  })
  return reasons.length > 0
    ? result('NEEDS_REVIEW', limit, reasons, true)
    : result('CONFIRMED', limit, [])
}

export const computeRegulationLimits = (
  site: SiteContext,
  rules: RegulationLimitRuleData[],
): RegulationLimits => {
  const siteReasons =
    site.zoningDistricts.length === 0
      ? ['대지에 걸린 용도지역을 찾지 못했습니다.', ...site.siteReasons]
      : site.siteReasons
  const siteStatus: RegulationLimitStatus =
    site.zoningDistricts.length === 0
      ? 'UNDETERMINABLE'
      : siteReasons.length > 0
        ? 'NEEDS_REVIEW'
        : 'CONFIRMED'

  const metrics = METRICS.map((metric): RegulationMetricLimit => {
    const zones = site.zoningDistricts.map((zone) =>
      zoneLimit(metric, zone, site, rules),
    )
    const status = worstStatus([
      siteStatus,
      ...zones.map((zone) => zone.status),
    ])
    const limitPercent =
      status === 'CONFIRMED' && zones.length === 1
        ? zones[0]!.limitPercent
        : null
    const maxAreaSqm =
      limitPercent !== null && site.siteAreaSqm !== null
        ? new Decimal(site.siteAreaSqm).mul(limitPercent).div(100).toString()
        : null
    return {metric, status, limitPercent, maxAreaSqm, zones}
  })

  return {
    pnu: site.pnu,
    address: site.address,
    referenceDate: site.referenceDate,
    status: worstStatus(metrics.map((metric) => metric.status)),
    siteAreaSqm: site.siteAreaSqm,
    metrics,
    siteReasons,
    engineVersion: ENGINE_VERSION,
  }
}
