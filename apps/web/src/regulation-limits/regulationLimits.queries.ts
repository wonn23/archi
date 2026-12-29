import type {
  BuildingOrdinanceClauseRow,
  RegulationLimitMetric,
  RegulationLimitRuleRow,
  RegulationLimits,
  RegulationLimitsQuery,
} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

export const limitsKey = (query: RegulationLimitsQuery | null) =>
  ['regulation-limits', query] as const

/** 조회 중인 지표를 비교 정보가 없는 구 응답과 구분한다. 캐시에는 서버 응답만 저장한다. */
export interface LimitResult extends RegulationLimits {
  pending?: {siteArea: boolean; metrics: RegulationLimitMetric[]}
}

/** 같은 필지·기준일의 조문은 유지하고, 바뀐 입력에 의존하는 계산만 비운다. */
export const unchangedLimits = (
  data: RegulationLimits | undefined,
  previous: RegulationLimitsQuery | null | undefined,
  current: RegulationLimitsQuery | null,
): LimitResult | undefined => {
  if (
    !data ||
    !previous ||
    !current ||
    previous.pnu !== current.pnu ||
    previous.referenceDate !== current.referenceDate
  )
    return
  const siteArea = previous.siteArea !== current.siteArea
  const pending: RegulationLimitMetric[] = []
  const metrics = data.metrics.map((item) => {
    const {metric} = item
    const changed =
      previous.zonePlans !== current.zonePlans ||
      (metric === '건폐율'
        ? previous.buildingArea !== current.buildingArea
        : previous.floorAreaForFar !== current.floorAreaForFar ||
          previous.grossFloorArea !== current.grossFloorArea)
    if (!siteArea && !changed) return item
    pending.push(metric)
    return {
      ...item,
      comparison: undefined,
      ...(siteArea && {limitPercent: null, maxAreaSqm: null}),
    }
  })
  return {
    ...data,
    metrics,
    pending: {siteArea, metrics: pending},
    ...(data.mixedZoning?.areaLimits && {
      mixedZoning: {
        ...data.mixedZoning,
        areaLimits: data.mixedZoning.areaLimits.map((limit) =>
          pending.includes(limit.metric)
            ? {...limit, review: undefined}
            : limit,
        ),
      },
    }),
    ...(siteArea && {siteAreaSqm: null, siteAreaSource: null, siteNotes: []}),
  }
}

/** 대지의 건폐율·용적률 법정 한도. 기준일은 api가 오늘(한국 시간)로 정한다. */
export const useRegulationLimitsQuery = (
  query: RegulationLimitsQuery | null,
  ready = true,
) => {
  return useQuery({
    queryKey: limitsKey(query),
    placeholderData: (data, previous) =>
      unchangedLimits(data, previous?.queryKey[1], query),
    queryFn: () => getApi<RegulationLimits>('/api/regulation-limits', query!),
    enabled: !!query && ready,
    // 규칙 테이블이 바뀔 수 있어 토지 조회와 달리 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/** 규칙 테이블 전체. 화면에서 걸러 보므로 한 번에 받는다. */
export const useRegulationLimitRulesQuery = (enabled = true) => {
  return useQuery({
    queryKey: ['regulation-limit-rules'],
    queryFn: () =>
      getApi<RegulationLimitRuleRow[]>('/api/regulation-limit-rules'),
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/** 일조·높이 조례 테이블 전체. 화면에서 걸러 보므로 한 번에 받는다. */
export const useBuildingOrdinanceClausesQuery = () => {
  return useQuery({
    queryKey: ['building-ordinance-clauses'],
    queryFn: () =>
      getApi<BuildingOrdinanceClauseRow[]>('/api/building-ordinance-clauses'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
