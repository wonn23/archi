import type {
  LegalChangeDecision,
  LegalChangeDetail,
  LegalChanges,
} from '@archi/types'
import {useMutation, useQuery, useQueryClient} from '@tanstack/react-query'
import {getApi, patchApi} from '@/lib/api'

/** 법령 개정 목록과 마지막 확인 결과. 운영 홈과 운영 메뉴도 같은 조회를 쓴다. */
export const useLegalChangesQuery = () => {
  return useQuery({
    queryKey: ['legal-changes'],
    queryFn: () => getApi<LegalChanges>('/api/legal-changes'),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/** 개정 하나의 옛 조문과 새 조문. */
export const useLegalChangeDetailQuery = (id: string) => {
  return useQuery({
    queryKey: ['legal-changes', id],
    queryFn: () => getApi<LegalChangeDetail>(`/api/legal-changes/${id}`),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}

/** 개정 때문에 다시 확인할 규칙 묶음을 처리하거나 되돌린다. 검토 결과도 달라지므로 받아 둔 자료를 모두 다시 확인하게 한다. */
export const useDecideLegalChangeMutation = (
  changeId: string,
  ruleSetId: string,
) => {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (decision: LegalChangeDecision) =>
      patchApi(
        `/api/legal-changes/${changeId}/rule-sets/${ruleSetId}`,
        decision,
      ),
    onSettled: () => client.invalidateQueries(),
  })
}
