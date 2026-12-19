import {getApi} from '@/lib/api'
import {JusoSearchRequest, JusoSearchResult} from '@archi/types'
import {keepPreviousData, useQuery} from '@tanstack/react-query'

export const useSearchJusoQuery = (params: JusoSearchRequest) => {
  return useQuery({
    queryKey: ['juso', 'search', params],
    queryFn: () => getApi<JusoSearchResult>('/api/addresses/search', params),
    enabled: params.keyword.trim().length > 0,
    // 페이지를 넘기는 동안 이전 목록을 유지해 표가 깜빡이지 않게 한다.
    placeholderData: keepPreviousData,
  })
}
