import type {
  RuleSetDetail,
  IndividualReviewEvent,
  IndividualReviewChange,
  RuleSetStatusChange,
  RuleSetSummary,
} from '@archi/types'
import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {getApi, patchApi} from '@/lib/api'

export const useRuleSetsQuery = () => {
  return useQuery({
    queryKey: ['rule-sets'],
    queryFn: () => getApi<RuleSetSummary[]>('/api/rule-sets'),
    staleTime: 0,
    retry: false,
  })
}

export const useRuleSetQuery = (id: string) => {
  return useQuery({
    queryKey: ['rule-sets', id],
    queryFn: () => getApi<RuleSetDetail>(`/api/rule-sets/${id}`),
    staleTime: 0,
    retry: false,
  })
}

/** 규칙의 상태는 조례 목록과 검토 결과에도 나오므로, 바꾸거나 이미 바뀌어 거절되면 받아 둔 자료를 모두 다시 확인하게 한다. */
export const useChangeRuleSetStatusMutation = (id: string) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (change: RuleSetStatusChange) =>
      patchApi(`/api/rule-sets/${id}/status`, change),
    onSettled: () => client.invalidateQueries(),
  })
}

export const useReviewEventsQuery = (
  id: string,
  key: string,
  session: string,
) => {
  // 키 자체는 캐시 식별자에 노출하지 않는다. 새 조회마다 별도 세션을 발급한다.
  const fetchEvents = () =>
    getApi<IndividualReviewEvent[]>(`/api/rules/${id}/reviews`, undefined, {
      'X-Review-Key': key,
    })
  return useQuery({
    queryKey: ['review-events', id, session],
    queryFn: fetchEvents,
    enabled: Boolean(key && session),
    gcTime: 0,
    retry: false,
  })
}

export const useChangeIndividualReviewMutation = (key: string) => {
  return useMutation({
    mutationFn: ({id, change}: {id: string; change: IndividualReviewChange}) =>
      patchApi(`/api/rules/${id}/review`, change, {'X-Review-Key': key}),
    retry: false,
    networkMode: 'always',
    gcTime: 0,
  })
}

/** 같은 지자체의 같은 조례를 근거로 둔 다른 종류만 추가 조회한다. 판본은 상세에서 구분한다. */
export const useRelatedRuleSets = (current: RuleSetDetail) => {
  const {id, jurisdiction, sourceTitles, reviewCounts} = current
  const list = useRuleSetsQuery()
  const candidates = (list.data ?? []).filter(
    (item) =>
      reviewCounts &&
      item.reviewCounts &&
      item.id !== id &&
      item.jurisdiction === jurisdiction &&
      item.sourceTitles.some((title) => sourceTitles.includes(title)),
  )
  const related = useQueries({
    queries: candidates.map((item) => ({
      queryKey: ['rule-sets', item.id],
      queryFn: () => getApi<RuleSetDetail>(`/api/rule-sets/${item.id}`),
      retry: false,
    })),
  })
  return {
    sets: [
      current,
      ...related.flatMap((query) =>
        query.data?.reviewCounts ? [query.data] : [],
      ),
    ],
    incomplete: list.isError || related.some((query) => query.isError),
    loading: list.isLoading || related.some((query) => query.isLoading),
  }
}
