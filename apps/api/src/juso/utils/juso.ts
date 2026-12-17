/** juso.go.kr 주소 항목을 Address로 바꾸고 PNU를 만든다. */
import {JusoResponseError, JusoResultError} from '@/common/errors/juso.error'
import type {JusoSearchItemDto} from '@/juso/dto/juso-search-item.dto'
import type {JusoSearchResultDto} from '@/juso/dto/juso-search-result.dto'
import type {Address, JusoSearchRequest} from '@archi/types'
import {isNil, mapValues, omitBy, pick} from 'lodash'

export const JUSO_SEARCH_URL =
  'https://business.juso.go.kr/addrlink/addrLinkApi.do'

/** 주소 검색 API 요청 URL. 승인키와 응답 형식은 서버가 정한다. */
export const jusoSearchUrl = (req: JusoSearchRequest, key: string): string => {
  const params = mapValues(
    omitBy({confmKey: key, resultType: 'json', ...req}, isNil),
    String,
  )
  return `${JUSO_SEARCH_URL}?${new URLSearchParams(params)}`
}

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

const padLotNumber = (value: string): string => {
  JusoResponseError.assert(/^\d+$/.test(value.trim()), undefined, {
    lotNumber: value,
  })
  return String(Number(value)).padStart(4, '0')
}

export const toPnu = (
  item: Pick<JusoItem, 'admCd' | 'mtYn' | 'lnbrMnnm' | 'lnbrSlno'>,
): string => {
  // bdMgtSn 앞자리는 옛 지번일 수 있어 쓰지 않는다.
  const land = item.mtYn === '1' ? '2' : '1' // API: 대지 0/산 1, PNU: 대지 1/산 2
  const pnu = `${item.admCd}${land}${padLotNumber(item.lnbrMnnm)}${padLotNumber(item.lnbrSlno)}`
  JusoResponseError.assert(/^\d{19}$/.test(pnu), undefined, {pnu})
  return pnu
}

export const toAddress = (item: JusoItem): Address => {
  return {
    id: item.bdMgtSn,
    roadAddress: item.roadAddr,
    jibunAddress: item.jibunAddr,
    zipCode: item.zipNo,
    buildingName: item.bdNm,
    pnu: toPnu(item),
  }
}

/** juso.go.kr 주소 검색 API 응답. common의 숫자 값도 문자열로 온다. */
interface JusoSearchResponse {
  results?: {
    common?: {
      totalCount: string
      currentPage: string
      countPerPage: string
      errorCode: string
      errorMessage: string
    }
    juso?: Omit<JusoSearchItemDto, 'pnu'>[]
  }
}

/** 웹에 내려줄 주소 항목 필드. 원본의 나머지 필드(rn·emdNo 등)는 버린다. */
const ITEM_KEYS: (keyof Omit<JusoSearchItemDto, 'pnu'>)[] = [
  'roadAddr',
  'roadAddrPart1',
  'roadAddrPart2',
  'jibunAddr',
  'engAddr',
  'zipNo',
  'admCd',
  'rnMgtSn',
  'bdMgtSn',
  'detBdNmList',
  'bdNm',
  'bdKdcd',
  'siNm',
  'sggNm',
  'emdNm',
  'liNm',
  'rn',
  'udrtYn',
  'buldMnnm',
  'buldSlno',
  'mtYn',
  'lnbrMnnm',
  'lnbrSlno',
  'hstryYn',
  'relJibun',
  'hemdNm',
]

/**
 * juso.go.kr 주소 검색 응답을 JusoSearchResult로 바꾼다.
 * 오류 응답도 HTTP 200으로 오므로 errorCode가 "0"이 아니면 오류로 던진다.
 * errorCode·errorMessage는 정상 응답에 싣지 않는다.
 */
export const toJusoSearchResult = (res: unknown): JusoSearchResultDto => {
  const {common, juso} = (res as JusoSearchResponse | null)?.results ?? {}
  JusoResponseError.assert(common)
  JusoResultError.assert(
    common.errorCode === '0',
    `${common.errorMessage} (${common.errorCode})`,
  )
  JusoResponseError.assert(Array.isArray(juso))

  return {
    totalCount: Number(common.totalCount),
    currentPage: Number(common.currentPage),
    countPerPage: Number(common.countPerPage),
    items: juso.map((item) => ({
      ...(pick(item, ITEM_KEYS) as Omit<JusoSearchItemDto, 'pnu'>),
      pnu: toPnu(item),
    })),
  }
}
