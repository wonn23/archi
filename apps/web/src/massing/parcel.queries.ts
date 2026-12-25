import type {Parcel, ParcelQuery} from '@archi/types'
import {useQuery} from '@tanstack/react-query'
import {getApi} from '@/lib/api'

/** 연속지적도의 필지 경계. 좌표는 EPSG:5179(m)다. */
export const useParcelQuery = (pnu: string | null) => {
  return useQuery({
    queryKey: ['continuous-cadastral-map', pnu],
    queryFn: () =>
      getApi<Parcel>('/api/continuous-cadastral-map', {
        pnu: pnu!,
      } satisfies ParcelQuery),
    enabled: !!pnu,
    staleTime: Infinity,
    retry: false,
  })
}
