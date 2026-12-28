import type {ZoningLayer} from '@archi/types'

export const VWORLD_BASE_URL = 'https://api.vworld.kr'
export const LAND_REGISTERS_URL = `${VWORLD_BASE_URL}/ned/data/ladfrlList`
export const LAND_CHARACTERISTICS_URL = `${VWORLD_BASE_URL}/ned/data/getLandCharacteristics`
export const LAND_USE_PLANS_URL = `${VWORLD_BASE_URL}/ned/data/getLandUseAttr`
/** 2D 데이터 API(GetFeature). 연속지적도·용도지역 레이어를 data 파라미터로 고른다. */
export const DATA_URL = `${VWORLD_BASE_URL}/req/data`

/** 연속지적도(필지 경계) 레이어. */
export const CONTINUOUS_CADASTRAL_LAYER = 'LP_PA_CBND_BUBUN'

export const ZONING_LAYERS: Record<ZoningLayer, string> = {
  도시지역: 'LT_C_UQ111',
  관리지역: 'LT_C_UQ112',
  농림지역: 'LT_C_UQ113',
  자연환경보전지역: 'LT_C_UQ114',
}

/** 행정구역 경계 레이어. 이름과 코드만 쓴다. */
export const SIDO_LAYER = 'LT_C_ADSIDO_INFO'
export const SIGUNGU_LAYER = 'LT_C_ADSIGG_INFO'
