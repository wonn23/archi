import type {
  RuleSetDetail,
  RuleSetStatusChange,
  RuleSetSummary,
} from '@archi/types'
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'
import {getApi, patchApi} from '@/lib/api'

export const useRuleSetsQuery = () => {
  return useQuery({
    queryKey: ['rule-sets'],
    queryFn: () => getApi<RuleSetSummary[]>('/api/rule-sets'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

export const useRuleSetQuery = (id: string) => {
  return useQuery({
    queryKey: ['rule-sets', id],
    queryFn: () => getApi<RuleSetDetail>(`/api/rule-sets/${id}`),
    staleTime: 5 * 60 * 1000,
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
