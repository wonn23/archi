import type {
  BuildingOrdinanceClauseRow,
  RegulationLimitRuleRow,
  RegulationLimits,
  RegulationLimitsQuery,
} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

export const limitsKey = (query: RegulationLimitsQuery | null) =>
  ['regulation-limits', query] as const

/** 같은 대지에서 다른 지표만 편집 중이면 유효한 지표를 계속 표시한다. */
export const unchangedLimits = (
  data: RegulationLimits | undefined,
  previous: RegulationLimitsQuery | null | undefined,
  current: RegulationLimitsQuery | null,
): RegulationLimits | undefined => {
  if (
    !data ||
    !previous ||
    !current ||
    previous.pnu !== current.pnu ||
    previous.siteArea !== current.siteArea ||
    previous.referenceDate !== current.referenceDate
  )
    return
  const metrics = data.metrics.filter(({metric}) =>
    metric === '건폐율'
      ? previous.buildingArea === current.buildingArea
      : previous.floorAreaForFar === current.floorAreaForFar &&
        previous.grossFloorArea === current.grossFloorArea,
  )
  if (metrics.length) return {...data, metrics}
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
export const useRegulationLimitRulesQuery = () => {
  return useQuery({
    queryKey: ['regulation-limit-rules'],
    queryFn: () =>
      getApi<RegulationLimitRuleRow[]>('/api/regulation-limit-rules'),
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
