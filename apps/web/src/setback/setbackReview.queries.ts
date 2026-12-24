import type {SetbackReviewQuery, ReviewItem} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 대지 안의 공지 검토. 입력 카드에 용도와 연면적이 있을 때만 조회한다. */
export const useSetbackReviewQuery = (query: SetbackReviewQuery | null) => {
  return useQuery({
    queryKey: ['setback-review', query],
    queryFn: () => getApi<ReviewItem>('/api/setback-review', query!),
    enabled: !!query,
    // 규칙 테이블이 바뀔 수 있어 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
