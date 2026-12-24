/** 브이월드 2D 데이터 API(/req/data, GetFeature) 공통 요청·응답 해석. */
import type {AreaGeometry} from '@archi/types'
import {
  VworldResponseError,
  VworldResultError,
} from '@/common/errors/vworld.error'
import {DATA_URL} from '@/vworld/constants/vworld-url'

/** 한 번에 받는 최대 건수(API 최대값). */
const MAX_SIZE = 1000

export interface DataFeature {
  properties: Record<string, string | null>
  geometry: AreaGeometry
}

interface DataResponse {
  response?: {
    status?: string
    error?: {code?: string; text?: string}
    result?: {featureCollection?: {features?: DataFeature[]}}
  }
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const dataUrl = (
  layer: string,
  filter: {attrFilter?: string; geomFilter?: string},
  key: string,
  domain?: string,
): string => {
  const {attrFilter, geomFilter} = filter
  const params = new URLSearchParams({
    service: 'data',
    version: '2.0',
    request: 'GetFeature',
    format: 'json',
    data: layer,
    key,
    size: String(MAX_SIZE),
    page: '1',
    // 면적을 ㎡로 바로 계산하도록 투영 좌표계로 받는다. geomFilter의 BOX 좌표도 이 좌표계를 따른다.
    crs: 'EPSG:5179',
  })
  if (attrFilter) params.set('attrFilter', attrFilter)
  if (geomFilter) params.set('geomFilter', geomFilter)
  if (domain) params.set('domain', domain)
  return `${DATA_URL}?${params}`
}

/** 응답의 feature 목록. 결과가 없으면(NOT_FOUND) 빈 배열이다. */
export const parseFeatures = (body: unknown): DataFeature[] => {
  const response = (body as DataResponse | null)?.response
  VworldResponseError.assert(response?.status)
  if (response.status === 'NOT_FOUND') return []
  VworldResultError.assert(
    response.status === 'OK',
    `${response.error?.text || '브이월드가 오류로 응답했습니다'} (${response.error?.code || 'UNKNOWN_ERROR'})`,
  )
  const features = response.result?.featureCollection?.features
  VworldResponseError.assert(Array.isArray(features))
  return features
}
