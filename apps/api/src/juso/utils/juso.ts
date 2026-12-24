import {
  JusoKeywordError,
  JusoResponseError,
  JusoResultError,
} from '@/common/errors/juso.error'
import type {JusoSearchItemDto} from '@/juso/dto/juso-search-item.dto'
import type {JusoSearchResultDto} from '@/juso/dto/juso-search-result.dto'
import type {Address, JusoSearchRequest} from '@archi/types'
import {isNil, mapValues, omitBy, pick} from 'lodash'

export const JUSO_SEARCH_URL =
  'https://business.juso.go.kr/addrlink/addrLinkApi.do'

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

/** 장애가 아니라 검색어 때문에 거절한 errorCode와, 검색어를 어떻게 고칠지 알리는 문장 */
const KEYWORD_GUIDES: Record<string, string> = {
  E0005: '검색어를 입력해 주세요',
  E0006:
    '시·도 이름만으로는 검색할 수 없습니다. 시·군·구나 도로명, 동 이름까지 입력해 주세요',
  E0008: '두 글자 이상 입력해 주세요',
  E0009:
    '숫자만으로는 검색할 수 없습니다. 도로명이나 동 이름을 함께 입력해 주세요',
  E0010: '검색어가 너무 깁니다. 한글 40자 이하로 줄여 주세요',
  E0011: '검색어에 10자리가 넘는 숫자는 쓸 수 없습니다',
  E0012:
    '숫자와 특수문자만으로는 검색할 수 없습니다. 도로명이나 동 이름을 함께 입력해 주세요',
  E0013:
    '검색할 수 없는 문자나 낱말이 들어 있습니다. %, =, >, <, [, ]를 빼 주세요',
  E0015:
    '검색 결과가 너무 많습니다. 도로명이나 동 이름, 번지까지 입력해 주세요',
}

/**
 * juso.go.kr 주소 검색 응답을 JusoSearchResult로 바꾼다.
 * 오류 응답도 HTTP 200으로 오므로 errorCode가 "0"이 아니면 오류로 던진다. 검색어를 고치면 되는 거절은 JusoKeywordError로 나눈다.
 * errorCode·errorMessage는 정상 응답에 싣지 않는다.
 */
export const toJusoSearchResult = (res: unknown): JusoSearchResultDto => {
  const {common, juso} = (res as JusoSearchResponse | null)?.results ?? {}
  JusoResponseError.assert(common)
  const keywordGuide = KEYWORD_GUIDES[common.errorCode]
  JusoKeywordError.assert(!keywordGuide, keywordGuide)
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
