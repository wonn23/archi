import type {
  InterpretationSummary,
  LawSummary,
  LegalSearchResult,
  OrdinanceSummary,
} from '@archi/types'
import {keepPreviousData, useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'
import type {LegalSearchScope} from '@/legal-search/legalSearchParams'

export const LEGAL_SEARCH_PAGE_SIZE = 20

const STALE_TIME = 5 * 60 * 1000

interface LegalSearchQuery {
  keyword: string
  searchScope: LegalSearchScope
  currentPage: number
}

const toRequest = (query: LegalSearchQuery) => ({
  ...query,
  pageSize: LEGAL_SEARCH_PAGE_SIZE,
})

/** 법령 검색. 시행예정을 포함하지 않으면 현행만 찾는다. 검색어가 없으면 조회하지 않는다. */
export const useLawsQuery = (
  query: LegalSearchQuery & {includesUpcoming: boolean},
) => {
  const {includesUpcoming, ...search} = query
  const statuses = includesUpcoming ? '현행,시행예정' : '현행'
  return useQuery({
    queryKey: ['laws', search, statuses],
    queryFn: () =>
      getApi<LegalSearchResult<LawSummary>>('/api/laws', {
        ...toRequest(search),
        statuses,
      }),
    enabled: !!search.keyword,
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
    retry: false,
  })
}

/** 자치법규 검색. 가장 최근에 공포된 버전만 찾는다. 시행 전일 수 있다. */
export const useOrdinancesQuery = (query: LegalSearchQuery) => {
  return useQuery({
    queryKey: ['ordinances', query],
    queryFn: () =>
      getApi<LegalSearchResult<OrdinanceSummary>>(
        '/api/ordinances',
        toRequest(query),
      ),
    enabled: !!query.keyword,
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
    retry: false,
  })
}

/** 법령해석례 검색. 최근 회신부터 나온다. */
export const useInterpretationsQuery = (query: LegalSearchQuery) => {
  return useQuery({
    queryKey: ['interpretations', query],
    queryFn: () =>
      getApi<LegalSearchResult<InterpretationSummary>>(
        '/api/interpretations',
        toRequest(query),
      ),
    enabled: !!query.keyword,
    placeholderData: keepPreviousData,
    staleTime: STALE_TIME,
    retry: false,
  })
}
