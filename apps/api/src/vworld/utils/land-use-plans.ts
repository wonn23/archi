/** 브이월드 토지이용계획속성조회(getLandUseAttr) 요청 주소와 응답 해석. */
import type {LandUsePlan, LandUsePlansQuery} from '@archi/types'
import {sortBy} from 'lodash'
import {
  VworldResponseError,
  VworldResultError,
} from '@/common/errors/vworld.error'
import {LAND_USE_PLANS_URL} from '@/vworld/constants/vworld-url'

/** 한 필지에 걸린 계획을 한 번에 받기 위한 검색건수(API 최대값). */
const MAX_ROWS = 1000

interface LandUsePlansResult {
  field?: LandUsePlan | LandUsePlan[]
  totalCount?: string
  resultCode?: string
  resultMsg?: string
}

interface LandUsePlansResponse {
  landUses?: LandUsePlansResult
  /** 조회 결과가 없으면 landUses 대신 이 키로 totalCount: '0'만 온다. */
  response?: LandUsePlansResult
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const landUsePlansUrl = (
  query: LandUsePlansQuery,
  key: string,
  domain?: string,
): string => {
  const url = LAND_USE_PLANS_URL
  const params = new URLSearchParams({
    key,
    pnu: query.pnu,
    format: 'json',
    numOfRows: String(MAX_ROWS),
    pageNo: '1',
  })
  if (query.cnflcAt) params.set('cnflcAt', query.cnflcAt)
  if (domain) params.set('domain', domain)
  return `${url}?${params}`
}

export const parseLandUsePlans = (body: unknown): LandUsePlan[] => {
  const response = body as LandUsePlansResponse | null
  if (response?.response?.totalCount === '0') return []
  const result = response?.landUses
  VworldResponseError.assert(result)
  // 오류 응답은 field 없이 resultCode(INVALID_KEY 등)·resultMsg만 온다.
  VworldResultError.assert(
    result.field || result.totalCount === '0',
    `${result.resultMsg || '브이월드가 오류로 응답했습니다'} (${result.resultCode || 'UNKNOWN_ERROR'})`,
  )
  // 결과가 한 건이면 배열이 아닌 객체로 올 수 있다.
  // 저촉여부(포함 1·저촉 2·접합 3), 지역지구코드, 도면번호 순으로 정렬해 같은 지역지구가 모여 보이게 한다.
  return result.field
    ? sortBy([result.field].flat(), [
        'cnflcAt',
        'prposAreaDstrcCode',
        'manageNo',
      ])
    : []
}
