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
  ZoningSliver,
} from '@archi/types'
import Decimal from 'decimal.js'
import {uniq} from 'lodash'
import {
  applicableRules,
  type RegulationLimitRuleData,
  type RuleConditionFlag,
} from './rules'
import {
  checkCoverage,
  toMixedZoning,
  zoningMismatchReason,
} from './mixed-zoning'
import type {SiteContext} from './site-context'
import {
  SLIVER_LIMIT_PERCENT,
  SLIVER_LIMIT_SQM,
  type ParcelZoningParts,
} from './zoning-parts'

export const ENGINE_VERSION = 'regulation-limits/1.4.0'

/** 필지·용도지역 도형의 교차 면적, 또는 도형을 가져오지 못한 사유. */
export type ZoningGeometry = ParcelZoningParts | {failureReason: string}

const METRICS: RegulationLimitMetric[] = ['건폐율', '용적률']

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
  provisos: rule.provisos,
  verificationStatus: rule.verificationStatus,
  revision: rule.revision,
})

/** 단서 조건별로 대지가 해당하는지(판별할 수 없으면 null)와 검토 사유. */
const CONDITIONS: Record<
  RuleConditionFlag,
  {
    applies: (site: SiteContext) => boolean | null
    reason: (rule: RegulationLimitRuleData) => string
  }
> = {
  성장관리계획구역: {
    applies: (site) => site.inGrowthManagementPlanArea,
    reason: (rule) =>
      `성장관리계획구역에 해당합니다. ${rule.sourceArticle} 단서(${rule.conditionNote})와 성장관리계획을 확인해야 합니다.`,
  },
  서울도심: {
    applies: () => null,
    reason: (rule) =>
      `서울도심 여부를 대지 정보로 판별하지 못했습니다. ${rule.sourceArticle} 단서(${rule.conditionNote})에 해당하는지 확인해야 합니다.`,
  },
  건축물용도: {
    applies: () => null,
    reason: (rule) =>
      `건축물 용도에 따라 수치가 달라집니다. ${rule.sourceArticle} 단서(${rule.conditionNote})를 설계안 용도로 확인해야 합니다.`,
  },
  대지면적: {
    applies: () => null,
    reason: (rule) =>
      `대지면적에 따라 수치가 달라집니다. ${rule.sourceArticle} 단서(${rule.conditionNote})를 확인해야 합니다.`,
  },
  세종해제지역: {
    applies: () => null,
    reason: (rule) =>
      `행정중심복합도시 해제지역 여부를 대지 정보로 판별하지 못했습니다. ${rule.sourceArticle} 단서(${rule.conditionNote})에 해당하는지 확인해야 합니다.`,
  },
}

// '제59조제4호가', '제64조제1항이'
const subjectParticle = (article: string): string =>
  /[항목]$/.test(article) ? '이' : '가'

/** 근거 조문이 바뀌었거나 없어졌거나 조례가 폐지됐으면 검토 사유. 그대로거나 조문과 연결되지 않았으면 null */
const revisionReason = (rule: RegulationLimitRuleData): string | null => {
  const {sourceTitle, sourceArticle, revision} = rule
  const {result, effectiveFrom, changes} = revision
  if (result === '변경없음' || result === '연결안됨') return null
  const source = `${sourceTitle} ${sourceArticle}`
  if (result === '폐지됨') {
    return `${sourceTitle}: ${effectiveFrom}에 폐지됐습니다. 대신 적용할 규정을 확인해야 합니다. 표시한 수치는 폐지 전 기준입니다.`
  }
  if (result === '삭제됨') {
    return `${source}${subjectParticle(sourceArticle)} ${effectiveFrom} 시행본에서 삭제됐거나 자리를 옮겼습니다. 새 조문을 확인해야 합니다.`
  }
  // 근거 조문은 그대로이고 상위 항·조나 하위 목만 바뀌었으면 어디가 바뀌었는지 적는다
  const changed = changes.map(({article}) => article)
  const relation = uniq(
    changed.map((path) => (path.startsWith(sourceArticle) ? '하위' : '상위')),
  ).join('·')
  const subject = changed.includes(sourceArticle)
    ? `${source}${subjectParticle(sourceArticle)}`
    : `${source}의 ${relation} 조문(${changed.join(', ')})이`
  return `${subject} ${effectiveFrom} 시행본에서 바뀌었습니다. 새 조문을 확인해야 합니다.`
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
  const decrees = found.filter((rule) => rule.authorityLevel === '시행령')
  const ordinances = found.filter((rule) => rule.authorityLevel === '조례')
  const basis = [...decrees, ...ordinances].map(toBasis)
  const revisionReasons = [...decrees, ...ordinances]
    .map(revisionReason)
    .filter((reason) => reason !== null)
  const isRevised = revisionReasons.length > 0
  const result = (
    status: RegulationLimitStatus,
    limitPercent: string | null,
    reasons: string[],
    isReferenceOnly = false,
  ): RegulationZoneLimit => ({
    zoningDistrictName,
    // 근거 조문이 바뀌었으면 기존 수치는 참고값이다. 수치를 자동으로 바꾸지 않는다
    status: isRevised ? worstStatus([status, 'NEEDS_REVIEW']) : status,
    limitPercent,
    isReferenceOnly: isReferenceOnly || (isRevised && limitPercent !== null),
    basis,
    reasons: [...reasons, ...revisionReasons],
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

/**
 * 도형으로 찾은 용도지역이 토지특성·토지이용계획과 다르거나, 하나뿐인 용도지역이 필지를 다 덮지 못하면 그 사유. 대지 전체를 검토필요로 만든다.
 * 둘 이상이면 비거나 겹친 면적은 mixedZoning이 적는다.
 */
const mismatchReasons = (
  site: SiteContext,
  geometry: ZoningGeometry | null,
): string[] => {
  if (!geometry || 'failureReason' in geometry) return []
  const mismatch = zoningMismatchReason(
    geometry.parts.map((part) => part.zoningDistrictName),
    site.zoningDistricts,
  )
  const coverage =
    geometry.parts.length === 1 ? checkCoverage(geometry).reason : null
  return [mismatch, coverage].filter((reason) => reason !== null)
}

const sliversOf = (geometry: ZoningGeometry | null): ZoningSliver[] =>
  geometry && !('failureReason' in geometry)
    ? geometry.slivers.map(({zoningDistrictName, geometryAreaSqm}) => ({
        zoningDistrictName,
        // 조각은 0.01㎡보다 작을 수 있어 부분 면적보다 자세히 적는다.
        geometryAreaSqm: geometryAreaSqm.toDecimalPlaces(4).toString(),
      }))
    : []

/**
 * 도형 조회 실패와 판정에서 뺀 조각. 사유로 적기만 하고 상태는 바꾸지 않는다.
 * 도형 없이 내던 기존 결과를 그대로 주고, 경계 오차 때문에 확정된 한도가 검토필요로 바뀌지 않게 하기 위함이다.
 * 뺀 용도지역이 토지특성·토지이용계획에는 있으면 mismatchReasons가 검토필요로 만든다.
 */
const geometryNotes = (geometry: ZoningGeometry | null): string[] => {
  if (geometry && 'failureReason' in geometry) return [geometry.failureReason]
  const slivers = sliversOf(geometry)
  if (slivers.length === 0) return []
  const list = slivers
    .map((part) => `${part.zoningDistrictName} ${part.geometryAreaSqm}㎡`)
    .join(', ')
  return [
    `제외한 조각: ${list}. ${SLIVER_LIMIT_SQM}㎡ 미만이면서 필지의 ${SLIVER_LIMIT_PERCENT}% 미만이라 도형 경계 오차로 보고 용도지역 판정에서 뺐습니다.`,
  ]
}

/**
 * geometry가 없으면(null) 복수용도지역 면적을 따지지 않는다.
 * enteredAreaSqm은 입력한 대지면적(㎡)이다. 있으면 토지대장 면적 대신 쓴다. 한도(%)는 대지면적과 관계없다.
 */
export const computeRegulationLimits = (
  site: SiteContext,
  rules: RegulationLimitRuleData[],
  geometry: ZoningGeometry | null = null,
  enteredAreaSqm: string | null = null,
): RegulationLimits => {
  const siteAreaSqm = enteredAreaSqm ?? site.siteAreaSqm
  const registerSource = site.siteAreaSqm === null ? null : '토지대장'
  const reasons = [...site.siteReasons, ...mismatchReasons(site, geometry)]
  const statusReasons =
    site.zoningDistricts.length === 0
      ? ['대지에 걸린 용도지역을 찾지 못했습니다.', ...reasons]
      : reasons
  const siteReasons = [...statusReasons, ...geometryNotes(geometry)]
  const siteStatus: RegulationLimitStatus =
    site.zoningDistricts.length === 0
      ? 'UNDETERMINABLE'
      : statusReasons.length > 0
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
      limitPercent !== null && siteAreaSqm !== null
        ? new Decimal(siteAreaSqm).mul(limitPercent).div(100).toString()
        : null
    return {metric, status, limitPercent, maxAreaSqm, zones}
  })

  const mixedZoning =
    geometry && !('failureReason' in geometry)
      ? toMixedZoning({
          geometry,
          registerAreaSqm: site.siteAreaSqm,
          enteredAreaSqm,
          limitOf: (metric, zoningDistrictName) =>
            zoneLimit(metric, zoningDistrictName, site, rules),
        })
      : null

  return {
    pnu: site.pnu,
    address: site.address,
    referenceDate: site.referenceDate,
    status: worstStatus(metrics.map((metric) => metric.status)),
    siteAreaSqm,
    siteAreaSource: enteredAreaSqm === null ? registerSource : '입력',
    metrics,
    siteReasons,
    mixedZoning,
    slivers: sliversOf(geometry),
    engineVersion: ENGINE_VERSION,
  }
}
