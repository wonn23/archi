import {describe, expect, it} from 'vitest'
import {
  JusoKeywordError,
  JusoResponseError,
  JusoResultError,
} from '@/common/errors/juso.error'
import {jusoSearchUrl, toJusoSearchResult, toPnu} from './utils/juso'

describe('jusoSearchUrl', () => {
  const REQ = {keyword: '세종대로 209', currentPage: 1, countPerPage: 10}

  it('승인키와 응답 형식을 붙이고 한글 검색어를 인코딩한다', () => {
    const url = new URL(jusoSearchUrl(REQ, 'KEY'))

    expect(url.origin + url.pathname).toBe(
      'https://business.juso.go.kr/addrlink/addrLinkApi.do',
    )
    expect(url.searchParams.get('confmKey')).toBe('KEY')
    expect(url.searchParams.get('resultType')).toBe('json')
    expect(url.searchParams.get('keyword')).toBe('세종대로 209')
    expect(url.searchParams.get('currentPage')).toBe('1')
    expect(url.searchParams.get('countPerPage')).toBe('10')
  })

  it('값이 없는 선택 항목은 URL에서 뺀다', () => {
    const url = new URL(jusoSearchUrl({...REQ, hstryYn: undefined}, 'KEY'))

    expect(url.searchParams.has('hstryYn')).toBe(false)
  })
})

const ITEM = {admCd: '1121510500', mtYn: '0', lnbrMnnm: '870', lnbrSlno: '0'}

describe('toPnu', () => {
  it('대지 번지를 PNU로 바꾼다', () => {
    expect(toPnu(ITEM)).toBe('1121510500108700000')
  })

  it('산 번지와 부번을 반영한다', () => {
    expect(toPnu({...ITEM, mtYn: '1', lnbrMnnm: '12', lnbrSlno: '3'})).toBe(
      '1121510500200120003',
    )
  })

  it('번지가 숫자가 아니거나 PNU 자릿수가 틀리면 응답 형식 오류를 던진다', () => {
    expect(() => toPnu({...ITEM, lnbrMnnm: ''})).toThrow(JusoResponseError)
    expect(() => toPnu({...ITEM, admCd: '11215'})).toThrow(JusoResponseError)
  })
})

describe('toJusoSearchResult', () => {
  const common = {
    totalCount: '1',
    currentPage: '1',
    countPerPage: '5',
    errorCode: '0',
    errorMessage: '정상',
  }
  const juso = {
    roadAddr: '서울특별시 마포구 성암로 301 (상암동)',
    jibunAddr: '서울특별시 마포구 상암동 1595',
    admCd: '1144012700',
    mtYn: '0',
    lnbrMnnm: '1595',
    lnbrSlno: '0',
    emdNo: '03',
  }

  it('common의 숫자 문자열을 숫자로 바꾸고 errorCode·errorMessage는 싣지 않는다', () => {
    const result = toJusoSearchResult({results: {common, juso: [juso]}})

    expect(result).toMatchObject({
      totalCount: 1,
      currentPage: 1,
      countPerPage: 5,
    })
    expect(result).not.toHaveProperty('errorCode')
    expect(result).not.toHaveProperty('errorMessage')
  })

  it('화면에 쓰는 필드만 남기고 나머지는 버린다', () => {
    const [item] = toJusoSearchResult({results: {common, juso: [juso]}}).items

    expect(item.roadAddr).toBe(juso.roadAddr)
    expect(item.admCd).toBe('1144012700')
    expect(item).not.toHaveProperty('emdNo')
  })

  it('각 주소 항목에 PNU를 계산해 싣는다', () => {
    const [item] = toJusoSearchResult({results: {common, juso: [juso]}}).items

    expect(item.pnu).toBe('1144012700115950000')
  })

  it('결과가 없으면 빈 목록을 돌려준다', () => {
    const result = toJusoSearchResult({
      results: {common: {...common, totalCount: '0'}, juso: []},
    })

    expect(result.items).toEqual([])
  })

  it('errorCode가 0이 아니면 juso.go.kr의 메시지와 코드로 오류를 던진다', () => {
    const res = {
      results: {
        common: {
          ...common,
          errorCode: 'E0001',
          errorMessage: '승인되지 않은 KEY 입니다.',
        },
      },
    }

    expect(() => toJusoSearchResult(res)).toThrow(JusoResultError)
    expect(() => toJusoSearchResult(res)).toThrow(
      '승인되지 않은 KEY 입니다. (E0001)',
    )
  })

  it('검색어를 고치면 되는 거절은 코드 없이 안내 문장만 담은 400 오류로 던진다', () => {
    const errorOf = (errorCode: string) => {
      try {
        toJusoSearchResult({results: {common: {...common, errorCode}}})
      } catch (error) {
        return error
      }
    }

    expect(errorOf('E0006')).toBeInstanceOf(JusoKeywordError)
    expect(errorOf('E0006')).toMatchObject({
      statusCode: 400,
      message: expect.stringMatching(/^시·도 이름만으로는 검색할 수 없습니다/),
    })
    expect(errorOf('E0015')).toBeInstanceOf(JusoKeywordError)
    expect(errorOf('E0014')).toBeInstanceOf(JusoResultError)
  })

  it('응답 형식이 예상과 다르면 응답 형식 오류를 던진다', () => {
    expect(() => toJusoSearchResult(null)).toThrow(JusoResponseError)
    expect(() => toJusoSearchResult({results: {common}})).toThrow(
      JusoResponseError,
    )
  })
})
