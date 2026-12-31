import {groupBy} from 'lodash'
import {groupSources} from './sourceGroups'
import type {
  RuleRow,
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
export const useRelatedRuleSets = (current: RuleSetDetail, source?: string) => {
  const {id, jurisdiction, sourceTitles, reviewCounts} = current
  const list = useRuleSetsQuery()
  const candidates = (list.data ?? []).filter(
    (item) =>
      Boolean(reviewCounts) === Boolean(item.reviewCounts) &&
      item.id !== id &&
      item.jurisdiction === jurisdiction &&
      item.sourceTitles.some((title) =>
        source ? source === title : sourceTitles.includes(title),
      ),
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
      ...related.flatMap((query) => (query.data ? [query.data] : [])),
    ],
    incomplete: list.isError || related.some((query) => query.isError),
    loading: list.isLoading || related.some((query) => query.isLoading),
  }
}

// 복수 근거 묶음이 하나뿐이면 해당 상세만, 여러 개면 종류별 목록을 한 번씩 재사용한다.
export const useSourceGroups = (sets: RuleSetSummary[]) => {
  const shared = sets.filter(({sourceTitles}) => sourceTitles.length > 1)
  const batches = Object.values(groupBy(shared, 'type'))
  const queries = useQueries({
    queries: batches.map((items) => {
      const [{id, type}] = items
      const single = items.length === 1
      return {
        queryKey: single ? ['rule-sets', id] : ['rules', type],
        queryFn: (): Promise<RuleSetDetail | RuleRow[]> =>
          single
            ? getApi<RuleSetDetail>(`/api/rule-sets/${id}`)
            : getApi<RuleRow[]>('/api/rules', {type}),
        select: (data: RuleSetDetail | RuleRow[]) =>
          Array.isArray(data) ? data : data.rules,
        staleTime: 300000,
        retry: false,
      }
    }),
  })
  const loading = queries.some((query) => query.isPending)
  return {
    loading,
    failed: queries.some((query) => query.isError),
    retry: () =>
      queries
        .filter((query) => query.isError)
        .forEach((query) => void query.refetch()),
    groups: loading
      ? []
      : groupSources(
          sets,
          queries.flatMap((query) => query.data ?? []),
        ),
  }
}
