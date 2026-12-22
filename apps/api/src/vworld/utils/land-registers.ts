/** 브이월드 토지임야목록조회(ladfrlList) 요청 주소와 응답 해석. */
import type {LandRegister, LandRegistersQuery} from '@archi/types'
import {
  VworldResponseError,
  VworldResultError,
} from '@/common/errors/vworld.error'
import {maxBy} from 'lodash'
import {LAND_REGISTERS_URL} from '@/vworld/constants/vworld-url'

/** 같은 필지의 기록을 한 번에 받기 위한 검색건수(API 최대값). */
const MAX_ROWS = 1000

interface LandRegistersResult {
  /** 목록 키 이름이 바깥 키와 같다. */
  ladfrlVOList?: LandRegister | LandRegister[]
  totalCount?: string
  /** 다른 조회와 달리 오류 코드·메시지가 resultCode·resultMsg가 아닌 error·message로 온다. */
  error?: string
  message?: string
}

interface LandRegistersResponse {
  ladfrlVOList?: LandRegistersResult
  /** 조회 결과가 없으면 ladfrlVOList 대신 이 키로 totalCount: '0'만 온다. */
  response?: LandRegistersResult
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const landRegistersUrl = (
  query: LandRegistersQuery,
  key: string,
  domain?: string,
): string => {
  const url = LAND_REGISTERS_URL
  const params = new URLSearchParams({
    key,
    pnu: query.pnu,
    format: 'json',
    numOfRows: String(MAX_ROWS),
    pageNo: '1',
  })
  if (domain) params.set('domain', domain)
  return `${url}?${params}`
}

export const parseLandRegisters = (body: unknown): LandRegister[] => {
  const response = body as LandRegistersResponse | null
  if (response?.response?.totalCount === '0') return []
  const result = response?.ladfrlVOList
  VworldResponseError.assert(result)
  // 오류 응답은 목록 없이 error(INVALID_KEY 등)·message만 온다.
  VworldResultError.assert(
    result.ladfrlVOList || result.totalCount === '0',
    `${result.message || '브이월드가 오류로 응답했습니다'} (${result.error || 'UNKNOWN_ERROR'})`,
  )
  // 결과가 한 건이면 배열이 아닌 객체로 올 수 있다.
  return result.ladfrlVOList ? [result.ladfrlVOList].flat() : []
}

/** 19자리 PNU면 보통 한 건이지만, 여러 건이 오면 데이터기준일자가 가장 늦은 기록을 고른다. */
export const latestLandRegister = (
  items: LandRegister[],
): LandRegister | undefined => {
  return maxBy(items, 'lastUpdtDt')
}
