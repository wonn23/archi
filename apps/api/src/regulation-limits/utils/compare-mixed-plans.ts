import type {
  MixedZoning,
  MixedPlanResult,
  RegulationLimitsQuery,
  RegulationLimitMetric,
  ZonePlanInput,
} from '@archi/types'
import Decimal from 'decimal.js'

const remaining = (limit: string | null, plan: string | null) =>
  limit == null || plan == null
    ? null
    : new Decimal(limit).minus(plan).toFixed()

/** 수치 비교는 보류 중에도 제공한다. 지역별 초과를 다른 지역의 여유로 상쇄하지 않는다. */
export const compareMixedPlans = (
  mixed: MixedZoning,
  input: Pick<
    RegulationLimitsQuery,
    'buildingArea' | 'floorAreaForFar' | 'zonePlans'
  >,
  held: Set<RegulationLimitMetric>,
) => {
  const {areaLimits, averageLimits, smallestPart, parts} = mixed
  const {zonePlans} = input
  const weighted = !!averageLimits?.length
  const plans: ZonePlanInput[] =
    weighted || !zonePlans ? [] : JSON.parse(zonePlans)
  const byName = new Map(plans.map((row) => [row.name, row]))
  const uncertain =
    !smallestPart ||
    parts.some(
      ({zoningDistrictName}) =>
        zoningDistrictName.endsWith('녹지지역') ||
        (!weighted && zoningDistrictName.endsWith('상업지역')),
    )
  for (const limit of areaLimits ?? []) {
    const {metric, totalSqm} = limit
    const field = metric === '건폐율' ? 'buildingArea' : 'floorAreaForFar'
    const rows: MixedPlanResult['rows'] = weighted
      ? []
      : limit.parts.map(({zoningDistrictName: name, maxAreaSqm}) => {
          const planSqm = byName.get(name)?.[field] ?? null
          return {name, planSqm, marginSqm: remaining(maxAreaSqm, planSqm)}
        })
    const complete = rows.every((row) => row.planSqm !== null)
    const planSqm = weighted
      ? (input[field] ?? null)
      : complete
        ? rows
            .reduce((sum, row) => sum.plus(row.planSqm!), new Decimal(0))
            .toFixed()
        : null
    const marginSqm = weighted ? remaining(totalSqm, planSqm) : null
    const excess = weighted
      ? marginSqm?.startsWith('-')
      : rows.some((row) => row.marginSqm?.startsWith('-'))
    const blocked =
      uncertain ||
      held.has(metric) ||
      totalSqm === null ||
      plans.some(
        (plan) => !parts.some((part) => part.zoningDistrictName === plan.name),
      )
    limit.review = {
      status: blocked
        ? '확인필요'
        : planSqm === null
          ? '입력필요'
          : excess
            ? '부적합'
            : '적합',
      planSqm,
      marginSqm,
      rows,
    }
  }
}
