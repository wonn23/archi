/** 브이월드 연속지적도(LP_PA_CBND_BUBUN) 요청 주소와 응답 해석. */
import type {Parcel, ParcelQuery} from '@archi/types'
import {CONTINUOUS_CADASTRAL_LAYER} from '@/vworld/constants/vworld-url'
import {dataUrl, parseFeatures} from '@/vworld/utils/data-features'

export const parcelUrl = (
  query: ParcelQuery,
  key: string,
  domain?: string,
): string => {
  const {pnu} = query
  return dataUrl(
    CONTINUOUS_CADASTRAL_LAYER,
    {attrFilter: `pnu:=:${pnu}`},
    key,
    domain,
  )
}

/** PNU 하나는 필지 하나다. 없으면 null. */
export const parseParcel = (body: unknown): Parcel | null => {
  const [feature] = parseFeatures(body)
  if (!feature) return null
  const {pnu, jibun, addr, jiga} = feature.properties
  return {
    pnu: pnu ?? '',
    jibun: jibun ?? '',
    addr: addr ?? '',
    jiga: jiga ?? '',
    geometry: feature.geometry,
  }
}
