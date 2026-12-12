/** 도로명주소 검색 API 응답 해석과 PNU 변환. */
import type {AddressSearchResult} from '@archi/types'

export const JUSO_URL = 'https://business.juso.go.kr/addrlink/addrLinkApi.do'
// 키 미승인·만료 등 사용자가 고칠 수 없는 오류. 나머지 코드는 검색어 문제다.
const SERVER_ERRORS = new Set(['-999', 'E0001', 'E0014'])

/** 검색어를 고치면 해결되는 오류. */
export class KeywordError extends Error {}

/** 키·네트워크 등 서버 쪽 오류. */
export class JusoError extends Error {}

export interface JusoItem {
  bdMgtSn: string
  roadAddr: string
  jibunAddr: string
  zipNo: string
  bdNm: string
  admCd: string
  mtYn: string
  lnbrMnnm: string
  lnbrSlno: string
}

export interface JusoResults {
  common: {errorCode: string; errorMessage: string; totalCount?: string}
  juso: JusoItem[] | null
}

function lotNumber(value: string): string {
  if (!/^\d+$/.test(value.trim())) throw new Error(`잘못된 번지: ${value}`)
  return String(Number(value)).padStart(4, '0')
}

export function toPnu(item: Pick<JusoItem, 'admCd' | 'mtYn' | 'lnbrMnnm' | 'lnbrSlno'>): string {
  // bdMgtSn 앞자리는 옛 지번일 수 있어 쓰지 않는다.
  const land = item.mtYn === '1' ? '2' : '1' // API: 대지 0/산 1, PNU: 대지 1/산 2
  const pnu = `${item.admCd}${land}${lotNumber(item.lnbrMnnm)}${lotNumber(item.lnbrSlno)}`
  if (!/^\d{19}$/.test(pnu)) throw new Error(`잘못된 PNU: ${pnu}`)
  return pnu
}

export function parse(results: JusoResults): AddressSearchResult {
  const {common} = results
  if (common.errorCode !== '0') {
    const ErrorClass = SERVER_ERRORS.has(common.errorCode) ? JusoError : KeywordError
    throw new ErrorClass(common.errorMessage)
  }
  return {
    total: Number(common.totalCount),
    items: (results.juso ?? []).map((item) => ({
      id: item.bdMgtSn,
      roadAddress: item.roadAddr,
      jibunAddress: item.jibunAddr,
      zipCode: item.zipNo,
      buildingName: item.bdNm,
      pnu: toPnu(item),
    })),
  }
}
