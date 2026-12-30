import type {
  RegulationComparison,
  RegulationCandidate,
  RegulationLimitsQuery,
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationMetricLimit,
  RegulationZoneLimit,
  ZoningSliver,
} from '@archi/types'
import {compareMixedPlans} from './compare-mixed-plans'
import Decimal from 'decimal.js'
import {uniq} from 'lodash'
import {
  applicableRules,
  type RegulationLimitRuleData,
  type RuleConditionFlag,
} from './rules'
import {
  MIXED_ZONING_BASIS,
  AREA_DIFF_LIMIT_PERCENT,
  checkCoverage,
  judgeSmallPart,
  toMixedZoning,
  zoningMismatchReason,
} from './mixed-zoning'
import {planRestrictions} from './plan-restrictions'
import type {SiteContext} from './site-context'
import {
  SLIVER_LIMIT_PERCENT,
  SLIVER_LIMIT_SQM,
  type ParcelZoningParts,
} from './zoning-parts'

export const ENGINE_VERSION = 'regulation-limits/2.3.0'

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

const toBasis = ({
  id,
  authorityLevel,
  jurisdiction,
  sourceTitle,
  sourceArticle,
  sourceUrl,
  sourceText,
  effectiveFrom,
  maxPercent,
  minPercent,
  provisos,
  verificationStatus,
  revision,
}: RegulationLimitRuleData): RegulationLimitBasis => ({
  ruleId: id,
  authorityLevel,
  jurisdiction,
  sourceTitle,
  sourceArticle,
  sourceUrl,
  sourceText,
  effectiveFrom,
  maxPercent,
  minPercent,
  provisos,
  verificationStatus,
  revision,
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

/** 근거 조문이 바뀌었거나 없어졌거나 조례가 폐지됐으면 검토 사유. 기준일에 변경 없음을 확인한 경우만 null */
const revisionReason = (rule: RegulationLimitRuleData): string | null => {
  const {sourceTitle, sourceArticle, revision} = rule
  const {result, effectiveFrom, changes} = revision
  if (result === '변경없음') return null
  const source = `${sourceTitle} ${sourceArticle}`
  if (result === '연결안됨')
    return `${source}의 기준일 시행본 또는 조문 연결을 확인하지 못했습니다. 현행 기준을 확인하세요.`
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

/** 기준일과 관할이 맞는 규칙의 위임 범위와 단서를 확인한다. */
const zoneLimit = (
  metric: RegulationLimitMetric,
  zoningDistrictName: string,
  site: SiteContext,
  rules: RegulationLimitRuleData[],
  area: string | null,
) => {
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
  const pending = found.flatMap(({reviewReason}) => reviewReason ?? [])
  const isRevised = revisionReasons.length > 0
  const needsReview = isRevised || pending.length > 0
  const revisions = basis.map((b) => b.revision.result)
  const candidates: RegulationCandidate[] = []
  const revisionKind = revisions.includes('폐지됨')
    ? '폐지전'
    : revisions.some((r) => r === '변경됨' || r === '삭제됨')
      ? '개정전'
      : isRevised
        ? '개정미검증'
        : null
  const result = (
    status: RegulationLimitStatus,
    limitPercent: string | null,
    reasons: string[],
    isReferenceOnly = false,
    conditionOnly = false,
  ): {
    zone: RegulationZoneLimit
    needsCheck: boolean
    canEstimate: boolean
  } => ({
    // 초안만으로 판정이 보류돼도 일반 상한은 참고 계산에 쓴다. 차단 규칙·단서·위임 범위만 있는 경우는 제외한다.
    canEstimate: status === 'CONFIRMED' && !isRevised,
    needsCheck: needsReview || (status !== 'CONFIRMED' && !conditionOnly),
    zone: {
      zoningDistrictName,
      // 근거 조문이 바뀌었으면 기존 수치는 참고값이다. 수치를 자동으로 바꾸지 않는다
      status: needsReview ? worstStatus([status, 'NEEDS_REVIEW']) : status,
      limitPercent,
      isReferenceOnly:
        isReferenceOnly || (needsReview && limitPercent !== null),
      referenceKind:
        revisionKind ??
        (status === 'MANUAL_REVIEW'
          ? '근거충돌'
          : !ordinances.length && decrees.length
            ? '시행령위임범위'
            : candidates.length
              ? '조건별'
              : isReferenceOnly
                ? '일반상한'
                : null),
      candidates,
      basis,
      reasons: [...reasons, ...revisionReasons, ...pending],
    },
  })

  const blocked = found.some(({blocked}) => blocked)
  if (blocked) return result('NEEDS_REVIEW', null, [])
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

  const {
    conditionFlag,
    conditionNote,
    sourceArticle,
    maxPercent,
    jurisdiction,
  } = ordinance
  let ordinanceMax = new Decimal(maxPercent)
  const busanArea =
    conditionFlag === '대지면적' &&
    jurisdiction === '부산광역시' &&
    metric === '용적률' &&
    zoningDistrictName === '제2종일반주거지역' &&
    conditionNote === '대지면적 1천제곱미터 초과 시 200퍼센트 이하'
  if (busanArea && area !== null && new Decimal(area).gt(1000))
    ordinanceMax = new Decimal(200)
  const downtown =
    conditionFlag === '서울도심' &&
    conditionNote?.match(/^서울도심: (\d+)퍼센트$/)
  if (downtown)
    candidates.push(
      {condition: '서울도심', limitPercent: downtown[1]!, sourceArticle},
      {condition: '그 밖의 지역', limitPercent: maxPercent, sourceArticle},
    )
  if (
    conditionFlag === '건축물용도' &&
    jurisdiction === '부산광역시' &&
    conditionNote?.endsWith('필지는 60퍼센트 이하')
  )
    candidates.push(
      {
        condition: conditionNote.split('필지는')[0]!.trim() + ' 필지',
        limitPercent: '60',
        sourceArticle,
      },
      {condition: '그 밖의 필지', limitPercent: maxPercent, sourceArticle},
    )
  if (busanArea && area === null)
    candidates.push(
      {condition: '대지면적 1,000㎡ 초과', limitPercent: '200', sourceArticle},
      {
        condition: '대지면적 1,000㎡ 이하',
        limitPercent: maxPercent,
        sourceArticle,
      },
    )
  const decreeMin =
    decree.minPercent === null ? null : new Decimal(decree.minPercent)
  const conflict = [
    ordinanceMax,
    ...candidates.map((c) => new Decimal(c.limitPercent)),
  ].find((value) => value.gt(decreeMax) || (decreeMin && value.lt(decreeMin)))
  if (conflict) {
    const range = decreeMin
      ? `${decreeMin}~${decreeMax}%`
      : `${decreeMax}% 이하`
    return result('MANUAL_REVIEW', null, [
      `조례 수치 ${conflict}%가 시행령 위임 범위(${range})를 벗어납니다. 특례·위임관계를 확인해야 합니다.`,
    ])
  }

  const limit = ordinanceMax.toString()
  const reasons = [decree, ordinance].flatMap((rule) => {
    if (rule === ordinance && busanArea && area !== null) return []
    const condition = rule.conditionFlag && CONDITIONS[rule.conditionFlag]
    return condition && condition.applies(site) !== false
      ? [condition.reason(rule)]
      : []
  })
  return reasons.length > 0
    ? result('NEEDS_REVIEW', limit, reasons, true, true)
    : result('CONFIRMED', limit, [])
}

/**
 * 속성과 도형의 용도지역이 다르거나 빈 면적·겹침이 허용 오차를 넘으면 두 지표 모두 확인한다.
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
  const coverage = checkCoverage(geometry).reason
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
 * 복수 지역에서 도형 조회 실패는 공통 보류 사유이며 단일 지역에서는 안내다.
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

type PlanAreas = Pick<
  RegulationLimitsQuery,
  'buildingArea' | 'floorAreaForFar' | 'zonePlans'
>

const compare = (input: {
  area: string | null
  plan: string | null
  limit: string | null
  check: boolean
  manual: boolean
  reasons: string[]
}): RegulationComparison => {
  const {area, plan, limit, check, manual, reasons} = input
  const product =
    area !== null && limit !== null ? new Decimal(area).mul(limit) : null
  const numerator = plan === null ? null : new Decimal(plan).mul(100)
  const difference = product && numerator ? product.minus(numerator) : null
  return {
    status: check
      ? '확인필요'
      : manual
        ? '직접판단'
        : area === null
          ? '입력필요'
          : difference === null
            ? '한도산출'
            : difference.isNegative()
              ? '기준초과'
              : '기준충족',
    planAreaSqm: plan,
    planPercent: area && numerator ? numerator.div(area).toFixed() : null,
    marginSqm: difference?.div(100).toFixed() ?? null,
    marginPercentPoint:
      area && difference ? difference.div(area).toFixed() : null,
    reasons,
  }
}

export const computeRegulationLimits = (
  site: SiteContext,
  rules: RegulationLimitRuleData[],
  geometry: ZoningGeometry | null = null,
  enteredAreaSqm: string | null = null,
  planAreas: PlanAreas = {},
): RegulationLimits => {
  const {
    pnu,
    address,
    referenceDate,
    zoningDistricts,
    siteAreaSqm: register,
    landscapeOverlap,
  } = site
  const {buildingArea, floorAreaForFar} = planAreas
  const siteAreaSqm = enteredAreaSqm ?? register
  const siteAreaSource =
    enteredAreaSqm !== null ? '입력' : register ? '토지대장' : null
  const shape = geometry && !('failureReason' in geometry) ? geometry : null
  const multiple = zoningDistricts.length > 1 || (shape?.parts.length ?? 0) > 1
  const siteNotes = [...(site.siteNotes ?? [])]
  const mismatches = mismatchReasons(site, geometry)
  const siteReasons = [...site.siteReasons, ...mismatches]
  if (!zoningDistricts.length)
    siteReasons.unshift('대지에 걸린 용도지역을 찾지 못했습니다.')
  if (siteAreaSource === '토지대장')
    siteNotes.push('토지대장 기준 · 법정 제외 면적 미반영')
  if (multiple && !shape)
    siteReasons.push(
      ...(geometry
        ? geometryNotes(geometry)
        : ['용도지역 도형이 없어 편입면적을 추정할 수 없습니다.']),
    )
  else siteNotes.push(...geometryNotes(geometry))
  const areaMismatch =
    shape &&
    register &&
    shape.parcelAreaSqm
      .minus(register)
      .abs()
      .mul(100)
      .gte(new Decimal(register).mul(AREA_DIFF_LIMIT_PERCENT))
  if (areaMismatch)
    siteReasons.push(
      '필지 도형과 토지대장 면적이 5% 이상 다릅니다. 지적도와 면적산출표에서 대지 경계를 확인하세요.',
    )
  if (site.uncertainArea && !siteReasons.length)
    siteReasons.push(
      '대지 경계·공제 면적을 지적도, 배치도와 면적산출표에서 확인하세요.',
    )
  const area = site.uncertainArea || areaMismatch ? null : siteAreaSqm
  const commonCheck = siteReasons.length > 0
  if (multiple) {
    siteReasons.push(
      '대지가 둘 이상의 용도지역에 걸칩니다. 결정도에서 각 부분의 면적과 예외를 확인하세요(법 제84조, 영 제94조 330㎡ 기준).',
    )
    if (
      (shape?.parts.length ?? 0) < 2 &&
      zoningDistricts.some((z) => z.endsWith('상업지역'))
    )
      siteNotes.push(
        '결정도와 지정 고시에서 도로변 띠 모양 상업지역 여부를 확인하세요(영 제94조 단서, 660㎡).',
      )
    if (
      (shape?.parts.length ?? 0) < 2 &&
      zoningDistricts.some((z) => z.endsWith('녹지지역'))
    )
      siteNotes.push(
        '법 제84조제3항의 녹지 최소 부분 여부와 중첩 면적, 괄호 예외를 확인하세요.',
      )
  }
  const zoneNames = uniq([
    ...zoningDistricts,
    ...(shape?.parts.map((p) => p.zoningDistrictName) ?? []),
  ])
  const held = new Set<RegulationLimitMetric>()
  const estimable = new Set<RegulationZoneLimit>()
  const metrics = METRICS.map((metric): RegulationMetricLimit => {
    const evaluated = zoneNames.map((name) =>
      zoneLimit(metric, name, site, rules, area),
    )
    for (const {zone, canEstimate} of evaluated) {
      if (canEstimate) estimable.add(zone)
    }
    const zones = evaluated.map(({zone}) => zone)
    const ids = new Set(zones.flatMap((z) => z.basis.map((b) => b.ruleId)))
    const restrictions = planRestrictions(
      site,
      metric,
      rules.filter((r) => ids.has(r.id)),
    )
    siteNotes.push(...restrictions.notes)
    const check =
      commonCheck ||
      restrictions.check.length > 0 ||
      evaluated.some(({needsCheck}) => needsCheck)
    const needsManual =
      restrictions.manual.length > 0 ||
      zones.some((z) => z.status !== 'CONFIRMED')
    if (check || needsManual) held.add(metric)
    const manual = multiple || needsManual
    const status = worstStatus([
      !zoningDistricts.length
        ? 'UNDETERMINABLE'
        : check || manual
          ? 'NEEDS_REVIEW'
          : 'CONFIRMED',
      ...zones.map((z) => z.status),
    ])
    if (check || manual)
      for (const zone of zones) {
        zone.isReferenceOnly = true
        zone.referenceKind ??= '일반상한'
      }
    const limitPercent =
      status === 'CONFIRMED' && zones.length === 1
        ? zones[0]!.limitPercent
        : null
    const maxAreaSqm =
      area && limitPercent
        ? new Decimal(area).mul(limitPercent).div(100).toFixed()
        : null
    const plan = (metric === '건폐율' ? buildingArea : floorAreaForFar) ?? null
    const reasons = uniq([
      ...zones.flatMap((z) => z.reasons),
      ...restrictions.check,
      ...restrictions.manual,
    ])
    if (metric === '건폐율' && plan && area && new Decimal(plan).gt(area))
      reasons.push(
        '건축면적이 대지면적보다 큽니다. 입력값과 산정 기준을 확인하세요.',
      )
    if (!check && !manual && area === null)
      reasons.push('산정 대지면적을 입력하세요.')
    const comparison = compare({
      area,
      plan,
      limit: limitPercent,
      check,
      manual,
      reasons,
    })
    return {metric, status, limitPercent, maxAreaSqm, zones, comparison}
  })
  const mixedZoning = shape
    ? toMixedZoning({
        geometry: shape,
        registerAreaSqm: register,
        enteredAreaSqm,
        limitOf: (metric, name) =>
          metrics
            .find((m) => m.metric === metric)!
            .zones.find((z) => z.zoningDistrictName === name)!,
      })
    : null
  // 공제 범위가 미확정이어도 입력·대장 면적 기준의 참고 계산은 가능하다.
  // 도형과 속성이 다르거나 면적 오차가 크면 지역별 배분 자체를 보류한다.
  const unreliableParts =
    areaMismatch ||
    landscapeOverlap ||
    mismatches.length > 0 ||
    site.unknownZones.length > 0
  if (mixedZoning && (unreliableParts || site.uncertainArea))
    mixedZoning.smallestPart = null
  if (mixedZoning && siteAreaSqm && !unreliableParts && site.uncertainArea)
    siteNotes.push(
      '지역별 상한 면적은 공제 범위가 확정되기 전의 참고값입니다. 실제 편입·공제 면적을 확인하세요.',
    )
  const calculated =
    mixedZoning && siteAreaSqm && !unreliableParts
      ? judgeSmallPart(mixedZoning, (metric, name) =>
          metrics
            .find((m) => m.metric === metric)!
            .zones.some(
              (z) => z.zoningDistrictName === name && estimable.has(z),
            ),
        )
      : mixedZoning
  if (calculated?.areaLimits) compareMixedPlans(calculated, planAreas, held)
  const usesDraftRules = metrics.some(({zones}) =>
    zones.some(({basis}) =>
      basis.some(({verificationStatus}) => verificationStatus === '초안'),
    ),
  )
  return {
    pnu,
    address,
    referenceDate,
    status: worstStatus(metrics.map((m) => m.status)),
    siteAreaSqm,
    siteAreaSource,
    metrics,
    siteReasons: uniq(siteReasons),
    siteNotes: uniq(siteNotes),
    mixedBasis: multiple ? MIXED_ZONING_BASIS : [],
    mixedZoning: calculated,
    slivers: sliversOf(geometry),
    usesDraftRules,
    engineVersion: ENGINE_VERSION,
  }
}
