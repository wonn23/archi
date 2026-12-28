/**
 * 둘 이상의 용도지역에 걸친 대지의 건폐율·용적률 참고 자료를 산출한다(법 제84조, 영 제94조).
 * 부분 면적은 브이월드 도형으로 추정한 값이라 결과는 늘 검토필요다. 일반 상한 대비 계획 면적 비교는 별도로 제공한다.
 * 상업지역과 녹지지역의 예외는 별도 확인한다.
 */
import type {
  MixedZoning,
  MixedZoningAreaLimit,
  MixedZoningBasis,
  MixedZoningLimit,
  MixedZoningPart,
  RegulationLimitMetric,
} from '@archi/types'
import Decimal from 'decimal.js'
import {isEqual, sortBy, uniq} from 'lodash'
import type {ParcelZoningParts, ZoningPart} from './zoning-parts'

/** 도형 오차 허용 비율(%) */
export const UNASSIGNED_LIMIT_PERCENT = new Decimal(1)
/** 필지 도형 면적과 토지대장 면적의 차이가 이 이상이면 검토 사유로 적는다(%). */
export const AREA_DIFF_LIMIT_PERCENT = new Decimal(5)
/** 영 제94조 본문의 규모(㎡). 단서의 660㎡는 띠 모양 상업지역인지 자동으로 알 수 없어 판정에 쓰지 않는다. */
const SMALL_PART_SQM = new Decimal(330)

const STRIP_REASON =
  '도시·군관리계획 결정도와 지정 고시에서 도로변 띠 모양 상업지역 지정 여부를 확인하세요(영 제94조 단서, 660㎡).'

const LAND_ACT = '국토의 계획 및 이용에 관한 법률'
const LAND_DECREE = '국토의 계획 및 이용에 관한 법률 시행령'

/** 판정 근거 조문. 법제처 원문 그대로다(법 2026-12-17 시행본, 영 2026-12-03 시행본). */
export const MIXED_ZONING_BASIS: MixedZoningBasis[] = [
  {
    sourceTitle: LAND_ACT,
    sourceArticle: '제84조제1항',
    sourceUrl:
      'https://www.law.go.kr/법령/국토의%20계획%20및%20이용에%20관한%20법률/제84조',
    sourceText:
      '① 하나의 대지가 둘 이상의 용도지역ㆍ용도지구 또는 용도구역(이하 이 항에서 "용도지역등"이라 한다)에 걸치는 경우로서 각 용도지역등에 걸치는 부분 중 가장 작은 부분의 규모가 대통령령으로 정하는 규모 이하인 경우에는 전체 대지의 건폐율 및 용적률은 각 부분이 전체 대지 면적에서 차지하는 비율을 고려하여 다음 각 호의 구분에 따라 각 용도지역등별 건폐율 및 용적률을 가중평균한 값을 적용하고, 그 밖의 건축 제한 등에 관한 사항은 그 대지 중 가장 넓은 면적이 속하는 용도지역등에 관한 규정을 적용한다. 다만, 건축물이 고도지구에 걸쳐 있는 경우에는 그 건축물 및 대지의 전부에 대하여 고도지구의 건축물 및 대지에 관한 규정을 적용한다. <개정 2012.2.1, 2017.4.18>\n1. 가중평균한 건폐율 = (f1x1 + f2x2 + … + fnxn) / 전체 대지 면적. 이 경우 f1부터 fn까지는 각 용도지역등에 속하는 토지 부분의 면적을 말하고, x1부터 xn까지는 해당 토지 부분이 속하는 각 용도지역등의 건폐율을 말하며, n은 용도지역등에 걸치는 각 토지 부분의 총 개수를 말한다.\n2. 가중평균한 용적률 = (f1x1 + f2x2 + … + fnxn) / 전체 대지 면적. 이 경우 f1부터 fn까지는 각 용도지역등에 속하는 토지 부분의 면적을 말하고, x1부터 xn까지는 해당 토지 부분이 속하는 각 용도지역등의 용적률을 말하며, n은 용도지역등에 걸치는 각 토지 부분의 총 개수를 말한다.',
  },
  {
    sourceTitle: LAND_ACT,
    sourceArticle: '제84조제3항',
    sourceUrl:
      'https://www.law.go.kr/법령/국토의%20계획%20및%20이용에%20관한%20법률/제84조',
    sourceText:
      '③ 하나의 대지가 녹지지역과 그 밖의 용도지역ㆍ용도지구 또는 용도구역에 걸쳐 있는 경우(규모가 가장 작은 부분이 녹지지역으로서 해당 녹지지역이 제1항에 따라 대통령령으로 정하는 규모 이하인 경우는 제외한다)에는 제1항에도 불구하고 각각의 용도지역ㆍ용도지구 또는 용도구역의 건축물 및 토지에 관한 규정을 적용한다. 다만, 녹지지역의 건축물이 고도지구 또는 방화지구에 걸쳐 있는 경우에는 제1항 단서나 제2항에 따른다. <개정 2017.4.18>',
  },
  {
    sourceTitle: LAND_DECREE,
    sourceArticle: '제94조',
    sourceUrl:
      'https://www.law.go.kr/법령/국토의%20계획%20및%20이용에%20관한%20법률%20시행령/제94조',
    sourceText:
      '제94조(2 이상의 용도지역ㆍ용도지구ㆍ용도구역에 걸치는 토지에 대한 적용기준) 법 제84조제1항 각 호 외의 부분 본문 및 같은 조 제3항 본문에서 "대통령령으로 정하는 규모"라 함은 330제곱미터를 말한다. 다만, 도로변에 띠 모양으로 지정된 상업지역에 걸쳐 있는 토지의 경우에는 660제곱미터를 말한다. <개정 2004.1.20, 2012.4.10, 2017.12.29>',
  },
]

const METRICS: RegulationLimitMetric[] = ['건폐율', '용적률']

/** 용도지역 하나의 한도(%). 산출하지 못하면 null. */
export type ZoneLimitLookup = (
  metric: RegulationLimitMetric,
  zoningDistrictName: string,
) => {limitPercent: string | null; isReferenceOnly: boolean}

/** 도형으로 찾은 용도지역과 토지특성·토지이용계획의 용도지역이 다르면 그 사유. 같으면 null. */
export const zoningMismatchReason = (
  geometryZones: string[],
  siteZones: string[],
): string | null => {
  const fromGeometry = sortBy(uniq(geometryZones))
  const fromAttributes = sortBy(uniq(siteZones))
  if (isEqual(fromGeometry, fromAttributes)) return null
  return `용도지역 도형으로 찾은 용도지역(${fromGeometry.join(', ') || '없음'})과 토지특성·토지이용계획의 용도지역(${fromAttributes.join(', ') || '없음'})이 다릅니다. 어느 쪽이 맞는지 확인해야 합니다.`
}

const percentOf = (part: Decimal, whole: Decimal): Decimal =>
  part.div(whole).mul(100)

interface MeasuredPart extends ZoningPart {
  /** 필지 도형에서 차지하는 비율 */
  ratio: Decimal
  /** 비율 × 대지면적. 추정값이라 0.0001㎡ 단위로 반올림한다. 대지면적을 모르면 null */
  areaSqm: Decimal | null
}

const measure = (
  {parts, parcelAreaSqm}: ParcelZoningParts,
  siteArea: Decimal | null,
): MeasuredPart[] =>
  parts.map((part) => {
    const ratio = part.geometryAreaSqm.div(parcelAreaSqm)
    return {
      ...part,
      ratio,
      areaSqm: siteArea ? ratio.mul(siteArea).toDecimalPlaces(4) : null,
    }
  })

const sizeOf = ({areaSqm, geometryAreaSqm}: MeasuredPart): Decimal =>
  areaSqm ?? geometryAreaSqm.toDecimalPlaces(4)

const minByArea = (parts: MeasuredPart[]): MeasuredPart =>
  parts.reduce((min, part) =>
    part.geometryAreaSqm.lt(min.geometryAreaSqm) ? part : min,
  )

const sum = (values: Decimal[]): Decimal =>
  values.reduce((total, value) => total.plus(value), new Decimal(0))

/** 용도지역이 비거나 겹친 비율이 기준을 넘으면 그 사유. 둘 다 이하이면 null. 서로 상쇄되지 않도록 따로 본다. */
const coverageReason = (
  unassignedPercent: Decimal,
  overlapPercent: Decimal,
): string | null => {
  const reasons = [
    unassignedPercent.gt(UNASSIGNED_LIMIT_PERCENT)
      ? `필지 도형의 ${unassignedPercent.toDecimalPlaces(6)}%가 어느 용도지역 도형에도 속하지 않습니다(기준 ${UNASSIGNED_LIMIT_PERCENT}%).`
      : null,
    overlapPercent.gt(UNASSIGNED_LIMIT_PERCENT)
      ? `용도지역 도형이 서로 겹쳐 부분 면적의 합이 실제로 덮은 면적보다 필지 도형의 ${overlapPercent.toDecimalPlaces(6)}%만큼 큽니다(기준 ${UNASSIGNED_LIMIT_PERCENT}%).`
      : null,
  ].filter((reason) => reason !== null)
  return reasons.length > 0
    ? `${reasons.join(' ')} 용도지역 경계를 확인해야 합니다.`
    : null
}

/** 필지에서 용도지역이 비거나 겹친 비율(%)과, 기준을 넘을 때의 사유. */
export const checkCoverage = ({
  parcelAreaSqm,
  parts,
  slivers,
  coveredAreaSqm,
}: ParcelZoningParts): {
  unassignedPercent: Decimal
  overlapPercent: Decimal
  reason: string | null
} => {
  const total = sum([...parts, ...slivers].map((part) => part.geometryAreaSqm))
  // 도형 연산의 소수 오차로 0보다 조금 작아질 수 있다.
  const sharePercent = (area: Decimal) =>
    percentOf(Decimal.max(area, 0), parcelAreaSqm)
  const unassignedPercent = sharePercent(parcelAreaSqm.minus(coveredAreaSqm))
  const overlapPercent = sharePercent(total.minus(coveredAreaSqm))
  return {
    unassignedPercent,
    overlapPercent,
    reason: coverageReason(unassignedPercent, overlapPercent),
  }
}

const areaDiffReason = (
  parcelAreaSqm: Decimal,
  register: Decimal | null,
  areaDiffPercent: Decimal | null,
): string | null =>
  areaDiffPercent?.abs().gte(AREA_DIFF_LIMIT_PERCENT)
    ? `필지 도형 면적(${parcelAreaSqm.toDecimalPlaces(2)}㎡)과 토지대장 면적(${register}㎡)이 ${areaDiffPercent.toDecimalPlaces(2)}% 차이 납니다(기준 ${AREA_DIFF_LIMIT_PERCENT}%). 부분 면적 환산을 확인해야 합니다.`
    : null

const toPart = (
  part: MeasuredPart,
  limitOf: ZoneLimitLookup,
): MixedZoningPart => ({
  zoningDistrictName: part.zoningDistrictName,
  geometryAreaSqm: part.geometryAreaSqm.toDecimalPlaces(4).toString(),
  ratioPercent: part.ratio.mul(100).toDecimalPlaces(2).toString(),
  areaSqm: part.areaSqm?.toString() ?? null,
  limits: METRICS.map((metric): MixedZoningLimit => ({
    metric,
    limitPercent: limitOf(metric, part.zoningDistrictName).limitPercent,
    isReferenceOnly: true,
  })),
})

interface AreaCheck {
  unassignedPercent: Decimal
  overlapPercent: Decimal
  areaDiffPercent: Decimal | null
  coverage: string | null
  /** 추정 면적에서 오는 검토 사유 */
  reasons: string[]
}

/** 용도지역이 빠지거나 겹친 비율과 토지대장 면적과의 차이를 구한다. */
const checkAreas = (
  geometry: ParcelZoningParts,
  register: Decimal | null,
  entered: Decimal | null,
): AreaCheck => {
  const {parcelAreaSqm} = geometry
  const {
    unassignedPercent,
    overlapPercent,
    reason: coverage,
  } = checkCoverage(geometry)
  const areaDiffPercent = register
    ? percentOf(parcelAreaSqm.minus(register), register)
    : null
  const reasons = [
    '부분 면적은 브이월드 연속지적도·용도지역 도형으로 추정한 값입니다. 측량 면적과 다를 수 있으니 확인해야 합니다.',
    entered
      ? `부분 면적은 입력한 대지면적(${entered}㎡)을 필지 도형의 용도지역 비율로 나눈 값입니다. 대지 경계가 필지와 다르면 용도지역별 면적이 달라지므로 확인해야 합니다.`
      : null,
    register || entered
      ? null
      : '토지대장 면적이 없어 도형 면적으로 최소 부분을 추정했습니다. 부분 면적은 환산하지 않았습니다.',
    coverage,
    areaDiffReason(parcelAreaSqm, register, areaDiffPercent),
  ].filter((reason) => reason !== null)
  return {
    unassignedPercent,
    overlapPercent,
    areaDiffPercent,
    coverage,
    reasons,
  }
}

/** 용도지역이 둘 이상인 대지의 부분별 면적·한도. 용도지역이 하나 이하이면 null. */
export const toMixedZoning = (input: {
  geometry: ParcelZoningParts
  /** 토지대장 면적(㎡, 10진 문자열). 모르면 null */
  registerAreaSqm: string | null
  /** 입력한 대지면적(㎡, 10진 문자열). 있으면 토지대장 면적 대신 이 면적으로 계산한다 */
  enteredAreaSqm?: string | null
  limitOf: ZoneLimitLookup
}): MixedZoning | null => {
  const {geometry, registerAreaSqm, enteredAreaSqm, limitOf} = input
  if (geometry.parts.length < 2) return null

  const register =
    registerAreaSqm === null ? null : new Decimal(registerAreaSqm)
  const entered = enteredAreaSqm ? new Decimal(enteredAreaSqm) : null
  const siteArea = entered ?? register
  const parts = measure(geometry, siteArea)
  const smallest = minByArea(parts)
  const {
    unassignedPercent,
    overlapPercent,
    areaDiffPercent,
    coverage,
    reasons,
  } = checkAreas(geometry, register, entered)
  const measured = parts.map((part) => toPart(part, limitOf))
  for (const {limits, zoningDistrictName} of measured) {
    for (const {metric, limitPercent} of limits) {
      if (limitPercent === null)
        reasons.push(
          `${zoningDistrictName}의 ${metric} 일반 상한을 확인하세요.`,
        )
    }
  }
  if (
    parts.some(({zoningDistrictName}) =>
      zoningDistrictName.endsWith('상업지역'),
    )
  )
    reasons.push(STRIP_REASON)
  if (
    parts.some(({zoningDistrictName}) =>
      zoningDistrictName.endsWith('녹지지역'),
    )
  )
    reasons.push(
      '법 제84조제3항 본문과 괄호 예외를 확인하세요. 녹지 부분이 최소이면서 영 제94조 규모 이하인지, 중첩 면적은 어떻게 산정했는지 확인하세요.',
    )
  return {
    status: 'NEEDS_REVIEW',
    reasons,
    basis: MIXED_ZONING_BASIS,
    smallestPart: coverage
      ? null
      : {
          zoningDistrictName: smallest.zoningDistrictName,
          areaSqm: sizeOf(smallest).toString(),
        },
    parts: measured,
    averageLimits: null,
    areaLimits: null,
    parcelGeometryAreaSqm: geometry.parcelAreaSqm.toDecimalPlaces(2).toString(),
    unassignedPercent: unassignedPercent.toDecimalPlaces(2).toString(),
    overlapPercent: overlapPercent.toDecimalPlaces(2).toString(),
    siteAreaSqm: siteArea?.toString() ?? null,
    registerAreaSqm: register?.toString() ?? null,
    areaDiffPercent: areaDiffPercent?.toDecimalPlaces(2).toString() ?? null,
  }
}

/** 부분마다 추정 편입면적 × 한도(㎡)와 그 합. 한도를 모르는 부분은 null이고 합도 비운다. */
const areaLimit = (
  parts: MixedZoningPart[],
  metric: RegulationLimitMetric,
  isUsable: (metric: RegulationLimitMetric, name: string) => boolean,
): MixedZoningAreaLimit => {
  const areas = parts.map(({zoningDistrictName, areaSqm, limits}) => {
    const limit = limits.find((item) => item.metric === metric)?.limitPercent
    return {
      zoningDistrictName,
      maxAreaSqm:
        isUsable(metric, zoningDistrictName) &&
        areaSqm !== null &&
        limit != null
          ? new Decimal(areaSqm).mul(limit).div(100).toString()
          : null,
    }
  })
  const known = areas.flatMap(({maxAreaSqm}) =>
    maxAreaSqm === null ? [] : [new Decimal(maxAreaSqm)],
  )
  return {
    metric,
    totalSqm: known.length === areas.length ? sum(known).toString() : null,
    parts: areas,
  }
}

/** 법 제84조제1항 각 호: (f1x1 + … + fnxn) ÷ 전체 대지 면적. 상한 면적의 합을 모르면 null */
const weightedPercent = (
  parts: MixedZoningPart[],
  totalSqm: string | null,
): string | null =>
  totalSqm === null
    ? null
    : new Decimal(totalSqm)
        .mul(100)
        .div(sum(parts.map(({areaSqm}) => new Decimal(areaSqm!))))
        .toString()

/**
 * 부분별 상한 면적을 붙이고, 가장 작은 부분이 330㎡ 이하이면 가중평균한 참고 상한도 붙인다.
 * 330㎡를 넘으면 적용 방식을 사용자에게 맡긴다. 부분별 상한은 각각 적용할 때의 값이고, 합은 두 방식이 같다.
 * 녹지지역이 걸치면 가장 작은 부분이 녹지일 때만 가중평균한다(법 제84조제3항 괄호).
 * 공제 범위가 미확정이면 부분별 참고 면적만 제공하고 적용 방식은 정하지 않는다.
 */
export const judgeSmallPart = (
  mixedZoning: MixedZoning,
  isUsable: (metric: RegulationLimitMetric, name: string) => boolean,
): MixedZoning => {
  const {smallestPart, parts, reasons} = mixedZoning
  const areaLimits = METRICS.map((metric) => areaLimit(parts, metric, isUsable))
  if (!smallestPart) return {...mixedZoning, areaLimits}
  if (new Decimal(smallestPart.areaSqm).gt(SMALL_PART_SQM)) {
    const exception = parts.some(({zoningDistrictName}) =>
      /상업지역$|녹지지역$/.test(zoningDistrictName),
    )
    return {
      ...mixedZoning,
      areaLimits,
      reasons: [
        ...reasons,
        exception
          ? `추정 최소 부분이 ${SMALL_PART_SQM}㎡를 넘습니다. 가중평균할지 용도지역별로 각각 적용할지 직접 판단하세요.`
          : `추정 최소 부분이 ${SMALL_PART_SQM}㎡를 넘어 용도지역별 일반 상한과 비교합니다.`,
      ],
    }
  }
  const isGreen = (name: string) => name.endsWith('녹지지역')
  if (
    parts.some(({zoningDistrictName}) => isGreen(zoningDistrictName)) &&
    !isGreen(smallestPart.zoningDistrictName)
  )
    return {...mixedZoning, areaLimits}
  return {
    ...mixedZoning,
    // 330㎡ 이하이면 띠 모양 상업지역이어도 결과가 같다.
    reasons: reasons.filter((reason) => reason !== STRIP_REASON),
    averageLimits: areaLimits.map(({metric, totalSqm}) => ({
      metric,
      limitPercent: weightedPercent(parts, totalSqm),
      isReferenceOnly: true,
    })),
    areaLimits,
  }
}
