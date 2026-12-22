import {describe, expect, it} from 'vitest'
import {LawNotFoundError, LawResultError} from '@/common/errors/law.error'
import {
  interpretationSearchUrl,
  toInterpretationDocument,
  toInterpretationSearchResult,
} from '@/interpretation/utils/interpretation'

const ITEM = {
  id: '1',
  안건명: '건설교통부 - 피로티가 층수산정에 포함되는지',
  법령해석례상세링크: '/DRF/lawService.do?OC=KEY&target=expc&ID=313167',
  회신기관명: '법제처',
  안건번호: '07-0430',
  법령해석례일련번호: '313167',
  질의기관명: '건설교통부',
  회신일자: '2008.01.18',
}

describe('interpretationSearchUrl', () => {
  it('검색 범위를 search 코드로 바꾸고 최근 회신부터 조회한다', () => {
    const {searchParams} = new URL(
      interpretationSearchUrl(
        {keyword: '필로티', searchScope: 'BODY', currentPage: 2, pageSize: 20},
        'KEY',
      ),
    )
    expect(Object.fromEntries(searchParams)).toEqual({
      OC: 'KEY',
      target: 'expc',
      type: 'JSON',
      search: '2',
      query: '필로티',
      display: '20',
      page: '2',
      sort: 'ddes',
    })
  })
})

describe('toInterpretationSearchResult', () => {
  it('한 건이라 객체로 와도 목록으로 바꾸고 인증키가 든 링크는 싣지 않는다', () => {
    const result = toInterpretationSearchResult({
      Expc: {resultCode: '00', totalCnt: '1', expc: ITEM},
    })
    expect(result).toEqual({
      totalCount: 1,
      items: [
        {
          interpretationId: '313167',
          title: '건설교통부 - 피로티가 층수산정에 포함되는지',
          caseNo: '07-0430',
          inquirer: '건설교통부',
          responder: '법제처',
          repliedDate: '2008-01-18',
          sourceUrl:
            'https://www.law.go.kr/LSW/expcInfoP.do?expcSeq=313167',
        },
      ],
    })
    expect(JSON.stringify(result)).not.toContain('KEY')
  })

  it('결과가 없으면 빈 목록이다', () => {
    expect(
      toInterpretationSearchResult({Expc: {resultCode: '00', totalCnt: '0'}}),
    ).toEqual({totalCount: 0, items: []})
  })

  it('result로 오류가 오면 법제처 메시지를 담아 던진다', () => {
    expect(() =>
      toInterpretationSearchResult({result: '검증 실패', msg: 'IP 등록'}),
    ).toThrow(LawResultError)
  })
})

describe('toInterpretationDocument', () => {
  it('질의요지·회답·이유를 줄바꿈을 지켜 담는다', () => {
    expect(
      toInterpretationDocument(
        '<ExpcService><법령해석례일련번호>313167</법령해석례일련번호><안건명><![CDATA[안건]]></안건명><안건번호>07-0430</안건번호><해석일자>20080118</해석일자><해석기관명>법제처</해석기관명><질의기관명>건설교통부</질의기관명><질의요지><![CDATA[\n  질의]]></질의요지><회답><![CDATA[회답]]></회답><이유><![CDATA[첫 문단\n\n  둘째 문단]]></이유></ExpcService>',
      ),
    ).toMatchObject({
      repliedDate: '2008-01-18',
      question: '질의',
      answer: '회답',
      reason: '첫 문단\n\n  둘째 문단',
      sourceUrl: 'https://www.law.go.kr/LSW/expcInfoP.do?expcSeq=313167',
    })
  })

  it('번호가 맞지 않으면 찾지 못했다고 던진다', () => {
    expect(() =>
      toInterpretationDocument('<Law>일치하는 법령해석례가 없습니다.</Law>'),
    ).toThrow(LawNotFoundError)
  })
})
