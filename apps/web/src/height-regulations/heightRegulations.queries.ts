import type {HeightRegulations, HeightRegulationsQuery} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 대지를 관할하는 건축 조례와 건축법령에서 찾은 층수·높이 조문. */
export const useHeightRegulationsQuery = (pnu: string | null) => {
  return useQuery({
    queryKey: ['height-regulations', pnu],
    queryFn: () =>
      getApi<HeightRegulations>('/api/height-regulations', {
        pnu: pnu!,
      } satisfies HeightRegulationsQuery),
    enabled: !!pnu,
    // 조례가 개정될 수 있어 캐시를 영구로 두지 않는다. 일부를 받지 못했으면 다음에 볼 때 바로 다시 조회한다.
    staleTime: ({state}) => (state.data?.failures.length ? 0 : 5 * 60 * 1000),
    retry: false,
  })
}
