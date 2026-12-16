import {describe, expect, it} from 'vitest'
import {jusoSearchUrl, toPnu} from './utils/juso'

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
})
