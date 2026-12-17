import type {RegulationLimits, RegulationLimitsQuery} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 대지의 건폐율·용적률 법정 한도. 기준일은 api가 오늘(한국 시간)로 정한다. */
export const useRegulationLimitsQuery = (pnu: string | null) => {
  return useQuery({
    queryKey: ['regulation-limits', pnu],
    queryFn: () =>
      getApi<RegulationLimits>('/api/regulation-limits', {
        pnu: pnu!,
      } satisfies RegulationLimitsQuery),
    enabled: !!pnu,
    // 규칙 테이블이 바뀔 수 있어 토지 조회와 달리 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
