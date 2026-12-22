/** 브이월드 토지특성속성조회(getLandCharacteristics) 요청 주소와 응답 해석. */
import type {LandCharacteristic, LandCharacteristicsQuery} from '@archi/types'
import {
  VworldResponseError,
  VworldResultError,
} from '@/common/errors/vworld.error'
import {maxBy} from 'lodash'
import {LAND_CHARACTERISTICS_URL} from '@/vworld/constants/vworld-url'

/** 한 필지의 연도별 기록과 같은 연도의 갱신 이력을 한 번에 받기 위한 검색건수(API 최대값). */
const MAX_ROWS = 1000

interface LandCharacteristicsResponse {
  landCharacteristicss?: {
    field?: LandCharacteristic | LandCharacteristic[]
    totalCount?: string
    resultCode?: string
    resultMsg?: string
  }
  /** 조회 결과가 없으면 landCharacteristicss 대신 이 키로 totalCount: '0'만 온다. */
  response?: {totalCount?: string}
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const landCharacteristicsUrl = (
  query: LandCharacteristicsQuery,
  key: string,
  domain?: string,
): string => {
  const url = LAND_CHARACTERISTICS_URL
  const params = new URLSearchParams({
    key,
    pnu: query.pnu,
    format: 'json',
    numOfRows: String(MAX_ROWS),
    pageNo: '1',
  })
  if (query.stdrYear) params.set('stdrYear', query.stdrYear)
  if (domain) params.set('domain', domain)
  return `${url}?${params}`
}

export const parseLandCharacteristics = (
  body: unknown,
): LandCharacteristic[] => {
  const response = body as LandCharacteristicsResponse | null
  if (response?.response?.totalCount === '0') return []
  const result = response?.landCharacteristicss
  VworldResponseError.assert(result)
  // 오류 응답은 field 없이 resultCode(INCORRECT_KEY 등)·resultMsg만 온다. 조회 결과가 없으면 totalCount가 0이다.
  VworldResultError.assert(
    result.field || result.totalCount === '0',
    `${result.resultMsg || '브이월드가 오류로 응답했습니다'} (${result.resultCode || 'UNKNOWN_ERROR'})`,
  )
  // 결과가 한 건이면 배열이 아닌 객체로 올 수 있다.
  return result.field ? [result.field].flat() : []
}

/** 정렬 키. 연도·월·일자 모두 자릿수가 고정이라 문자열로 비교한다. */
const recency = (item: LandCharacteristic): string => {
  return `${item.stdrYear}-${item.stdrMt}|${item.lastUpdtDt}`
}

/**
 * 가장 최근 기록 한 건. 기준연도·기준월이 가장 늦은 것, 같으면 데이터기준일자가 가장 늦은 것.
 * 브이월드는 같은 기준연도의 기록을 갱신할 때마다 행을 더해 데이터기준일자만 다른 행이 여럿 올 수 있다.
 */
export const latestLandCharacteristic = (
  items: LandCharacteristic[],
): LandCharacteristic | undefined => {
  return maxBy(items, recency)
}
