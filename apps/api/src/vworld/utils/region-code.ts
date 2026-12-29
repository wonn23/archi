/** 브이월드 행정구역 레이어에서 지자체 이름으로 지역코드를 찾는다. */
import {
  SIDO_LAYER,
  SIGUNGU_LAYER,
  VWORLD_BASE_URL,
} from '@/vworld/constants/vworld-url'
import {parseFeatures} from '@/vworld/utils/data-features'

export interface Region {
  /** 전체 이름(경상북도 김천시, 충청남도 천안시 동남구) */
  name: string
  code: string
}

// 전국을 덮는 상자. 도형은 받지 않으므로 응답이 작다
const NATIONWIDE_BOX = 'BOX(120,30,135,42)'

/** 요청 URL. 인증키가 들어가므로 로그·오류 메시지에 남기지 않는다. */
export const regionLayerUrl = (
  layer: typeof SIDO_LAYER | typeof SIGUNGU_LAYER,
  key: string,
  domain: string,
): string => {
  const params = new URLSearchParams({
    service: 'data',
    version: '2.0',
    request: 'GetFeature',
    format: 'json',
    data: layer,
    key,
    domain,
    size: '1000',
    geometry: 'false',
    crs: 'EPSG:4326',
    geomFilter: NATIONWIDE_BOX,
  })
  return `${VWORLD_BASE_URL}/req/data?${params}`
}

export const parseRegions = (body: unknown): Region[] =>
  parseFeatures(body).map(({properties}) => {
    const {ctp_kor_nm, ctprvn_cd, full_nm, sig_cd} = properties
    return {name: full_nm ?? ctp_kor_nm ?? '', code: sig_cd ?? ctprvn_cd ?? ''}
  })

// 통합 전에 만든 조례는 법제처가 옛 지자체 이름으로 준다
const RENAMED: Record<string, string> = {
  '(구)광주광역시': '전남광주통합특별시',
}

const commonPrefix = (codes: string[]): string => {
  const [first = ''] = codes
  const length = [...first].findIndex((_, index) =>
    codes.some((code) => code[index] !== first[index]),
  )
  return length < 0 ? first : first.slice(0, length)
}

/**
 * 지자체에 속한 모든 필지의 PNU가 함께 갖는 앞자리. 서울특별시 11, 경상북도 김천시 47150.
 * 구로 나뉜 시는 구 코드의 공통 앞자리다(천안시 4413). 없는 지자체면 null
 */
export const findRegionCode = (
  organization: string,
  sidos: Region[],
  sigungus: Region[],
): string | null => {
  const current = RENAMED[organization] ?? organization
  const sido = sidos.find(({name}) => name === current)
  if (sido) return sido.code
  const codes = sigungus
    .filter(({name}) => name === current || name.startsWith(`${current} `))
    .map(({code}) => code)
  return commonPrefix(codes) || null
}
