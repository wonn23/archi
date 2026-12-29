import type {LegalChangeRuleType, RuleRow, RulesQuery} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 한 종류의 규칙 전체. 화면에서 걸러 보므로 한 번에 받는다. */
export const useRulesQuery = (type: LegalChangeRuleType) => {
  return useQuery({
    queryKey: ['rules', type],
    queryFn: () => getApi<RuleRow[]>('/api/rules', {type} satisfies RulesQuery),
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
