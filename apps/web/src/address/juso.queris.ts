import {getApi} from '@/lib/api'
import {JusoSearchRequest, JusoSearchResult} from '@archi/types'
import {useQuery} from '@tanstack/react-query'

export const useSearchJusoQuery = (params: JusoSearchRequest) => {
  return useQuery({
    queryKey: ['juso', 'search', params],
    queryFn: () => getApi<JusoSearchResult>('/api/addresses/search', params),
    enabled: params.keyword.trim().length > 0,
  })
}
