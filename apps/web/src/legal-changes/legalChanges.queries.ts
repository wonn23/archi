import type {LegalChangeDetail, LegalChanges} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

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
