import type {NorthSunlightReview, NorthSunlightReviewQuery} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 설계값으로 정북 일조 높이제한 적합 여부를 판정한다. 입력 카드에 높이와 거리가 있을 때만 조회한다. */
export const useNorthSunlightReviewQuery = (
  query: NorthSunlightReviewQuery | null,
) => {
  return useQuery({
    queryKey: ['north-sunlight-review', query],
    queryFn: () =>
      getApi<NorthSunlightReview>('/api/north-sunlight-review', query!),
    enabled: !!query,
    // 조문 테이블이 바뀔 수 있어 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
