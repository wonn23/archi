/** 토지이용규제정보서비스 토지이용행위 조회(arLandUseInfoService/DTsearchLunCd) 요청 주소와 응답 해석. */
import type {LandUseActivitiesQuery, LandUseActivity} from '@archi/types'
import {DATA_GO_BASE_URL, dataGoItems} from './data-go'

export const LAND_USE_ACTIVITIES_URL = `${DATA_GO_BASE_URL}/arLandUseInfoService/DTsearchLunCd`

/**
 * 검색 결과를 한 번에 받기 위한 한 페이지 결과수.
 * totalCount는 실제 건수보다 크게 올 수 있어('주택' 31건 중 25건만 옴) 페이지를 넘기지 않고 한 번에 받는다.
 */
const MAX_ROWS = 1000

interface LandUseActivitiesItems {
  item?: {LUN_NM?: string; LUN_CD?: string}[]
}

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const landUseActivitiesUrl = (
  query: LandUseActivitiesQuery,
  key: string,
): string => {
  const params = new URLSearchParams({
    serviceKey: key,
    landUseNm: query.landUseNm,
    numOfRows: String(MAX_ROWS),
    pageNum: '1',
  })
  return `${LAND_USE_ACTIVITIES_URL}?${params}`
}

/** 검색 결과. 찾은 행위가 없으면(NODATA_ERROR) 빈 배열. */
export const parseLandUseActivities = (doc: unknown): LandUseActivity[] => {
  const items = dataGoItems<LandUseActivitiesItems>(doc)?.item ?? []
  return items.map((item) => ({lunNm: item.LUN_NM ?? '', lunCd: item.LUN_CD ?? ''}))
}
