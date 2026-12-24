/**
 * 둘 이상의 용도지역에 걸친 대지의 건폐율·용적률 적용 방식을 정한다(법 제84조, 영 제94조).
 * 부분 면적은 브이월드 도형으로 추정한 값이라 결과는 늘 검토필요다. 설계안과의 적합 판정은 하지 않는다.
 */
import type {
  MixedZoning,
  MixedZoningBasis,
  MixedZoningLimit,
  MixedZoningMethod,
  MixedZoningPart,
  RegulationLimitMetric,
} from '@archi/types'
import Decimal from 'decimal.js'
import {isEqual, sortBy, uniq} from 'lodash'
import type {ParcelZoningParts, ZoningPart} from './zoning-parts'

/** 영 제94조 본문의 "대통령령으로 정하는 규모"(법 제84조제1항·제3항에 같이 쓴다). */
export const SMALL_PART_SQM = new Decimal(330)
/** 영 제94조 단서: 도로변에 띠 모양으로 지정된 상업지역에 걸쳐 있는 토지의 규모. */
export const COMMERCIAL_STRIP_PART_SQM = new Decimal(660)
/** 필지 도형 가운데 용도지역이 비거나 겹친 비율이 이보다 크면 가중평균을 구하지 않고 적용 방식도 확인필요로 둔다(%). 이하이면 도형 오차로 본다. */
export const UNASSIGNED_LIMIT_PERCENT = new Decimal(1)
/** 필지 도형 면적과 토지대장 면적의 차이가 이 이상이면 검토 사유로 적는다(%). */
export const AREA_DIFF_LIMIT_PERCENT = new Decimal(5)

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

const isCommercial = (name: string) => /상업지역$/.test(name)
const isGreen = (name: string) => /녹지지역$/.test(name)

/** 가장 작은 부분을 영 제94조의 규모와 비교한다. 상업지역이 있으면 330㎡ 초과 660㎡ 이하는 띠 모양인지에 따라 갈린다. */
const compareSize = (
  areaSqm: Decimal,
  hasCommercial: boolean,
): '이하' | '초과' | '띠모양확인' => {
  if (areaSqm.lte(SMALL_PART_SQM)) return '이하'
  return hasCommercial && areaSqm.lte(COMMERCIAL_STRIP_PART_SQM)
    ? '띠모양확인'
    : '초과'
}

/**
 * 녹지 규칙(법 제84조제3항)을 먼저 본다. 제3항이 "제1항에도 불구하고"로 시작하기 때문이다.
 * 녹지가 섞였는데 가장 작은 부분이 녹지가 아니면 각각적용으로 끝난다(상업 규칙은 영향 없음).
 * 가장 작은 부분이 녹지이면 그 면적을 규모와 비교하고, 이때 상업 규칙이 규모(330·660㎡)를 정한다.
 */
export const decideMethod = (
  zoningDistrictNames: string[],
  smallest: {zoningDistrictName: string; areaSqm: Decimal},
): {method: MixedZoningMethod; reason: string} => {
  const hasCommercial = zoningDistrictNames.some(isCommercial)
  const hasGreen = zoningDistrictNames.some(isGreen)
  const label = `${smallest.zoningDistrictName} ${smallest.areaSqm}㎡`
  if (hasGreen && !isGreen(smallest.zoningDistrictName)) {
    return {
      method: '각각적용',
      reason: `녹지지역이 섞여 있고 가장 작은 부분(${label})이 녹지지역이 아니므로, 법 제84조제3항에 따라 각 용도지역의 건폐율·용적률을 각각 적용합니다.`,
    }
  }
  const article = hasGreen
    ? '법 제84조제3항 괄호(가장 작은 부분이 녹지지역으로서 규모 이하)'
    : '법 제84조제1항'
  switch (compareSize(smallest.areaSqm, hasCommercial)) {
    case '이하':
      return {
        method: '가중평균',
        reason: `가장 작은 부분(${label})이 ${SMALL_PART_SQM}㎡ 이하이므로 ${article}에 따라 건폐율·용적률을 가중평균합니다.`,
      }
    case '띠모양확인':
      return {
        method: '확인필요',
        reason: `상업지역에 걸쳐 있고 가장 작은 부분(${label})이 ${SMALL_PART_SQM}㎡ 초과 ${COMMERCIAL_STRIP_PART_SQM}㎡ 이하입니다. 도로변에 띠 모양으로 지정된 상업지역이면 가중평균, 아니면 각각적용입니다(영 제94조 단서). 지정 형태를 확인해야 하며, 가중평균 값은 띠 모양일 때의 값입니다.`,
      }
    case '초과':
      return {
        method: '각각적용',
        reason: `가장 작은 부분(${label})이 ${hasCommercial ? COMMERCIAL_STRIP_PART_SQM : SMALL_PART_SQM}㎡를 넘으므로 각 용도지역의 건폐율·용적률을 각각 적용합니다(법 제84조${hasGreen ? '제3항' : '제1항'}, 영 제94조).`,
      }
  }
}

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
  part.div(whole).mul(100).toDecimalPlaces(2)

interface MeasuredPart extends ZoningPart {
  /** 필지 도형에서 차지하는 비율 */
  ratio: Decimal
  /** 비율 × 대지면적. 추정값이라 0.01㎡ 단위로 반올림한다. 대지면적을 모르면 null */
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
      areaSqm: siteArea ? ratio.mul(siteArea).toDecimalPlaces(2) : null,
    }
  })

const sizeOf = ({areaSqm, geometryAreaSqm}: MeasuredPart): Decimal =>
  areaSqm ?? geometryAreaSqm.toDecimalPlaces(2)

const minByArea = (parts: MeasuredPart[]): MeasuredPart =>
  parts.reduce((min, part) => (sizeOf(part).lt(sizeOf(min)) ? part : min))

const sum = (values: Decimal[]): Decimal =>
  values.reduce((total, value) => total.plus(value), new Decimal(0))

/** 용도지역이 비거나 겹친 비율이 기준을 넘으면 그 사유. 둘 다 이하이면 null. 서로 상쇄되지 않도록 따로 본다. */
const coverageReason = (
  unassignedPercent: Decimal,
  overlapPercent: Decimal,
): string | null => {
  const reasons = [
    unassignedPercent.gt(UNASSIGNED_LIMIT_PERCENT)
      ? `필지 도형의 ${unassignedPercent}%가 어느 용도지역 도형에도 속하지 않습니다(기준 ${UNASSIGNED_LIMIT_PERCENT}%).`
      : null,
    overlapPercent.gt(UNASSIGNED_LIMIT_PERCENT)
      ? `용도지역 도형이 서로 겹쳐 부분 면적의 합이 실제로 덮은 면적보다 필지 도형의 ${overlapPercent}%만큼 큽니다(기준 ${UNASSIGNED_LIMIT_PERCENT}%).`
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
    ? `필지 도형 면적(${parcelAreaSqm.toDecimalPlaces(2)}㎡)과 토지대장 면적(${register}㎡)이 ${areaDiffPercent}% 차이 납니다(기준 ${AREA_DIFF_LIMIT_PERCENT}%). 부분 면적 환산을 확인해야 합니다.`
    : null

const partLimits = (
  {zoningDistrictName, areaSqm}: MeasuredPart,
  limitOf: ZoneLimitLookup,
): MixedZoningLimit[] =>
  METRICS.map((metric) => {
    const {limitPercent, isReferenceOnly} = limitOf(metric, zoningDistrictName)
    return {
      metric,
      limitPercent,
      maxAreaSqm:
        limitPercent !== null && areaSqm
          ? areaSqm.mul(limitPercent).div(100).toString()
          : null,
      isReferenceOnly,
    }
  })

/**
 * 법 제84조제1항 각 호: (f1x1 + … + fnxn) ÷ 전체 대지 면적.
 * 1% 이하로 비거나 겹친 면적은 도형 오차이므로 부분 면적의 합을 전체로 삼는다. siteArea가 null이면 값을 비운다.
 */
const weightedAverage = (
  metric: RegulationLimitMetric,
  parts: MeasuredPart[],
  siteArea: Decimal | null,
  limitOf: ZoneLimitLookup,
): MixedZoningLimit => {
  const limits = parts.map((part) => limitOf(metric, part.zoningDistrictName))
  const isReferenceOnly = limits.some((limit) => limit.isReferenceOnly)
  if (!siteArea || limits.some(({limitPercent}) => limitPercent === null)) {
    return {metric, limitPercent: null, maxAreaSqm: null, isReferenceOnly}
  }
  const areas = parts.map(sizeOf)
  const weighted = sum(
    areas.map((area, index) => area.mul(limits[index]!.limitPercent!)),
  )
  const total = sum(areas)
  return {
    metric,
    limitPercent: weighted.div(total).toString(),
    maxAreaSqm: weighted.mul(siteArea).div(total).div(100).toString(),
    isReferenceOnly,
  }
}

/** 가중평균 값을 쓰는 방식인데 한도를 모르는 용도지역이 있으면 항목마다 사유를 적는다. */
const missingLimitReasons = (
  parts: MeasuredPart[],
  limitOf: ZoneLimitLookup,
): string[] =>
  METRICS.filter((metric) =>
    parts.some(
      ({zoningDistrictName}) =>
        limitOf(metric, zoningDistrictName).limitPercent === null,
    ),
  ).map(
    (metric) =>
      `${metric} 한도를 산출하지 못한 용도지역이 있어 ${metric} 가중평균을 구하지 못했습니다.`,
  )

const toPart = (
  part: MeasuredPart,
  limitOf: ZoneLimitLookup,
): MixedZoningPart => ({
  zoningDistrictName: part.zoningDistrictName,
  geometryAreaSqm: part.geometryAreaSqm.toDecimalPlaces(2).toString(),
  ratioPercent: part.ratio.mul(100).toDecimalPlaces(2).toString(),
  areaSqm: part.areaSqm?.toString() ?? null,
  limits: partLimits(part, limitOf),
})

/** 비거나 겹친 면적이 기준을 넘으면(coverage) 방식을 정하지 않고, 아니면 가장 작은 부분으로 정한다. */
const chooseMethod = (
  parts: MeasuredPart[],
  smallest: MeasuredPart,
  coverage: string | null,
): {method: MixedZoningMethod; reason: string} =>
  coverage
    ? {
        method: '확인필요',
        reason: `${coverage} 이 부분이 어느 용도지역인지에 따라 가장 작은 부분의 면적이 달라지므로 적용 방식을 정하지 않습니다.`,
      }
    : decideMethod(
        parts.map((part) => part.zoningDistrictName),
        {
          zoningDistrictName: smallest.zoningDistrictName,
          areaSqm: sizeOf(smallest),
        },
      )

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
      : '토지대장 면적이 없어 도형 면적으로 가장 작은 부분을 판정했습니다. 부분 면적과 가중평균은 구하지 않았습니다.',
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

/** 용도지역이 둘 이상인 대지의 적용 방식과 부분별 면적·한도. 용도지역이 하나 이하이면 null. */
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
  const {method, reason} = chooseMethod(parts, smallest, coverage)
  const usesAverage = method !== '각각적용'
  // null이면 가중평균 값을 비운다.
  const wholeArea = coverage ? null : siteArea

  return {
    status: 'NEEDS_REVIEW',
    method,
    methodReason: reason,
    reasons:
      usesAverage && wholeArea
        ? [...reasons, ...missingLimitReasons(parts, limitOf)]
        : reasons,
    basis: MIXED_ZONING_BASIS,
    smallestPart: {
      zoningDistrictName: smallest.zoningDistrictName,
      areaSqm: sizeOf(smallest).toString(),
    },
    parts: parts.map((part) => toPart(part, limitOf)),
    weightedAverage: usesAverage
      ? METRICS.map((metric) =>
          weightedAverage(metric, parts, wholeArea, limitOf),
        )
      : null,
    parcelGeometryAreaSqm: geometry.parcelAreaSqm.toDecimalPlaces(2).toString(),
    unassignedPercent: unassignedPercent.toString(),
    overlapPercent: overlapPercent.toString(),
    siteAreaSqm: siteArea?.toString() ?? null,
    registerAreaSqm: register?.toString() ?? null,
    areaDiffPercent: areaDiffPercent?.toString() ?? null,
  }
}
