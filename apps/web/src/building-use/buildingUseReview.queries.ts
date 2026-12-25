import type {BuildingUseReviewQuery, ReviewItem} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 건물 용도 적합 검토. 용도를 고른 뒤에 조회한다. */
export const useBuildingUseReviewQuery = (
  query: BuildingUseReviewQuery | null,
) => {
  return useQuery({
    queryKey: ['building-use-review', query],
    queryFn: () => getApi<ReviewItem>('/api/building-use-review', query!),
    enabled: !!query,
    // 별표가 개정되면 결과가 바뀔 수 있어 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
