import type {
  RuleSetDetail,
  IndividualReviewEvent,
  IndividualReviewChange,
  RuleSetSummary,
} from '@archi/types'
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'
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
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({id, change}: {id: string; change: IndividualReviewChange}) =>
      patchApi(`/api/rules/${id}/review`, change, {'X-Review-Key': key}),
    retry: false,
    networkMode: 'always',
    gcTime: 0,
    onSuccess: () => client.invalidateQueries(),
  })
}
