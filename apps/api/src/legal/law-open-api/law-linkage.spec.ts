import {describe, expect, it} from 'vitest'
import {LawNotFoundError, LawResultError} from '@/common/errors/law.error'
import {
  delegatedLawUrl,
  linkedLawUrl,
  ordinanceLinkUrl,
  toRawResponse,
} from '@/legal/law-open-api/utils/law-linkage'

const KEY = 'SECRET'

const query = (url: string) =>
  Object.fromEntries(new URL(url).searchParams.entries())

describe('delegatedLawUrl', () => {
  it('법령ID로 위임법령 본문 조회 주소를 만든다', () => {
    const url = delegatedLawUrl({lawId: '001823', format: 'JSON'}, KEY)

    expect(new URL(url).pathname).toBe('/DRF/lawService.do')
    expect(query(url)).toEqual({
      OC: KEY,
      target: 'lsDelegated',
      type: 'JSON',
      ID: '001823',
    })
  })

  it('법령일련번호는 MST로 넘긴다', () => {
    const url = delegatedLawUrl({lawSerialNo: '288701', format: 'XML'}, KEY)

    expect(query(url)).toMatchObject({MST: '288701', type: 'XML'})
  })
})

const page = {
  currentPage: 2,
  pageSize: 100,
  sort: 'ndes',
  format: 'JSON',
} as const

describe('linkedLawUrl', () => {
  it('검색어·정렬·페이지로 연계 법령 목록 조회 주소를 만든다', () => {
    const url = linkedLawUrl({keyword: '건축법', ...page}, KEY)

    expect(new URL(url).pathname).toBe('/DRF/lawSearch.do')
    expect(query(url)).toEqual({
      OC: KEY,
      target: 'lnkLs',
      type: 'JSON',
      query: '건축법',
      display: '100',
      page: '2',
      sort: 'ndes',
    })
  })
})

describe('ordinanceLinkUrl', () => {
  it('법령ID는 knd, 조 번호와 가지번호는 JO와 JOBR로 넘긴다', () => {
    const url = ordinanceLinkUrl(
      {
        lawId: '002118',
        articleNumber: '0080',
        articleBranchNumber: '02',
        ...page,
      },
      KEY,
    )

    expect(new URL(url).pathname).toBe('/DRF/lawSearch.do')
    expect(query(url)).toEqual({
      OC: KEY,
      target: 'lnkLsOrdJo',
      type: 'JSON',
      knd: '002118',
      JO: '0080',
      JOBR: '02',
      display: '100',
      page: '2',
      sort: 'ndes',
    })
  })

  it('조 번호가 없으면 JO와 JOBR을 보내지 않는다', () => {
    const params = query(ordinanceLinkUrl({lawId: '001823', ...page}, KEY))

    expect(params).not.toHaveProperty('JO')
    expect(params).not.toHaveProperty('JOBR')
  })
})

describe('toRawResponse', () => {
  it('JSON 응답은 인증키만 빼고 그대로 돌려준다', () => {
    const response = {
      lnkOrdJoSearch: {
        totalCnt: '1',
        law: {자치법규명: '강릉시 건축 조례', 링크: '/a.do?OC=SECRET&ID=1'},
      },
    }

    expect(toRawResponse(response, KEY)).toEqual({
      lnkOrdJoSearch: {
        totalCnt: '1',
        law: {자치법규명: '강릉시 건축 조례', 링크: '/a.do?ID=1'},
      },
    })
  })

  it('XML 응답은 오류로 보지 않고 문자열 그대로 돌려준다', () => {
    const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<lsDelegated/>'

    expect(toRawResponse(xml, KEY)).toBe(xml)
  })

  it('빈 본문이면 법령을 찾지 못한 오류를 던진다', () => {
    expect(() => toRawResponse('', KEY)).toThrow(LawNotFoundError)
  })

  it('HTML 오류 페이지면 제목을 담은 오류를 던진다', () => {
    const html = '<html><h2>미신청된 접근입니다.</h2></html>'

    expect(() => toRawResponse(html, KEY)).toThrow(LawResultError)
    expect(() => toRawResponse(html, KEY)).toThrow('미신청된 접근입니다.')
  })
})
