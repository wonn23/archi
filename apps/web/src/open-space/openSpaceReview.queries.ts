import type {OpenSpaceReviewQuery, ReviewItem} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 공개공지 검토. 입력 카드에 용도와 연면적이 있을 때만 조회한다. */
export const useOpenSpaceReviewQuery = (query: OpenSpaceReviewQuery | null) => {
  return useQuery({
    queryKey: ['open-space-review', query],
    queryFn: () => getApi<ReviewItem>('/api/open-space-review', query!),
    enabled: !!query,
    // 규칙 테이블이 바뀔 수 있어 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
