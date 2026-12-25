import type {
  ParkingRequirement,
  ParkingRequirementQuery,
  ParkingRequirementRules,
} from '@archi/types'
import {keepPreviousData, useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 부설주차장 최소 대수. 입력 카드에 용도와 연면적이 있을 때만 조회한다. */
export const useParkingRequirementQuery = (
  query: ParkingRequirementQuery | null,
  /** 입력이 바뀌어 다시 조회하는 동안 이전 결과를 남길지 */
  keepPrevious = false,
) => {
  return useQuery({
    queryKey: ['parking-requirement', query],
    queryFn: () =>
      getApi<ParkingRequirement>('/api/parking-requirement', query!),
    enabled: !!query,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    // 규칙 테이블이 바뀔 수 있어 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/** 주차장 조례 규칙 테이블 전체. 화면에서 걸러 보므로 한 번에 받는다. */
export const useParkingRequirementRulesQuery = () => {
  return useQuery({
    queryKey: ['parking-requirement-rules'],
    queryFn: () =>
      getApi<ParkingRequirementRules>('/api/parking-requirement-rules'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
