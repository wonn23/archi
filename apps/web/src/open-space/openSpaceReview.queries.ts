import type {OpenSpaceReview, OpenSpaceReviewQuery} from '@archi/types'
import {keepPreviousData, useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 공개공지 검토. 입력 카드에 용도와 연면적이 있을 때만 조회한다. */
export const useOpenSpaceReviewQuery = (
  query: OpenSpaceReviewQuery | null,
  /** 입력이 바뀌어 다시 조회하는 동안 이전 결과를 남길지 */
  keepPrevious = false,
) => {
  return useQuery({
    queryKey: ['open-space-review', query],
    queryFn: () => getApi<OpenSpaceReview>('/api/open-space-review', query!),
    enabled: !!query,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    // 규칙 테이블이 바뀔 수 있어 캐시를 영구로 두지 않는다.
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
