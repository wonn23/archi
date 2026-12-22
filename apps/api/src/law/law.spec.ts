import {describe, expect, it} from 'vitest'
import {toDetailPath} from '@/common/utils/open-law-response'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {
  type LawSearchItem,
  lawDetailUrl,
  lawSearchUrl,
  toLawDetail,
  toLawEntity,
  toLawSearchPage,
  toLawStatusParam,
  toLawSummary,
} from './utils/law'

describe('toLawStatusParam', () => {
  it('법령 시점을 법제처 nw 코드로 바꾼다', () => {
    expect(toLawStatusParam(['연혁'])).toBe('1')
    expect(toLawStatusParam(['시행예정'])).toBe('2')
    expect(toLawStatusParam(['현행'])).toBe('3')
  })

  it('여러 시점을 코드 순서대로 쉼표로 묶는다', () => {
    expect(toLawStatusParam(['현행', '연혁', '시행예정'])).toBe('1,2,3')
  })

  it('입력하지 않거나 비어 있으면 시행예정·현행(2,3)으로 조회한다', () => {
    expect(toLawStatusParam()).toBe('2,3')
    expect(toLawStatusParam([])).toBe('2,3')
  })
})

// 2026-12-18 법제처 eflaw 목록 조회 응답 중 한 건
const ITEM: LawSearchItem = {
  현행연혁코드: '시행예정',
  법령일련번호: '286805',
  자법타법여부: '',
  법령상세링크:
    '/DRF/lawService.do?OC=KEY&amp;target=eflaw&amp;MST=286805&amp;type=HTML&amp;mobileYn=&amp;efYd=20270617',
  법령명한글: '국토의 계획 및 이용에 관한 법률',
  법령구분명: '법률',
  소관부처명: '국토교통부',
  공포번호: '21796',
  제개정구분명: '타법개정',
  소관부처코드: '1613000',
  id: '1',
  법령ID: '009294',
  공동부령정보: '',
  시행일자: '20270617',
  공포일자: '20260616',
  법령약칭명: '국토계획법',
}

describe('toLawEntity', () => {
  it('응답 한 건을 laws 엔티티 값으로 바꾼다', () => {
    expect(toLawEntity(ITEM)).toEqual({
      lawId: '009294',
      lawSerialNo: '286805',
      status: '시행예정',
      name: '국토의 계획 및 이용에 관한 법률',
      abbreviation: '국토계획법',
      kindName: '법률',
      ministryName: '국토교통부',
      ministryCode: '1613000',
      promulgationNo: '21796',
      revisionType: '타법개정',
      promulgationDate: '2026-06-16',
      effectiveDate: '2027-06-17',
      selfOrOtherLaw: null,
      jointOrdinanceInfo: null,
      detailPath:
        '/DRF/lawService.do?target=eflaw&MST=286805&type=HTML&mobileYn=&efYd=20270617',
    })
  })

  it('현행연혁코드 현행·연혁을 그대로 저장한다', () => {
    expect(toLawEntity({...ITEM, 현행연혁코드: '현행'}).status).toBe('현행')
    expect(toLawEntity({...ITEM, 현행연혁코드: '연혁'}).status).toBe('연혁')
  })

  it('공포번호의 앞자리 0을 지킨다', () => {
    expect(toLawEntity({...ITEM, 공포번호: '01638'}).promulgationNo).toBe(
      '01638',
    )
  })

  it('모르는 현행연혁코드면 응답 형식 오류를 던진다', () => {
    expect(() => toLawEntity({...ITEM, 현행연혁코드: '폐지'})).toThrow(
      LawResponseError,
    )
  })

  it('날짜가 8자리 숫자가 아니면 응답 형식 오류를 던진다', () => {
    expect(() => toLawEntity({...ITEM, 시행일자: '2027-06-17'})).toThrow(
      LawResponseError,
    )
  })
})

describe('toDetailPath', () => {
  it('인증키(OC)를 빼고 나머지 파라미터는 순서대로 남긴다', () => {
    expect(
      toDetailPath('/DRF/lawService.do?OC=KEY&amp;target=eflaw&amp;MST=1'),
    ).toBe('/DRF/lawService.do?target=eflaw&MST=1')
  })
})

describe('lawSearchUrl', () => {
  it('인증키·대상·페이지·nw를 붙이고 한글 검색어를 인코딩한다', () => {
    const url = new URL(
      lawSearchUrl({keyword: '건축법', currentPage: 2, pageSize: 100}, 'KEY'),
    )

    expect(url.origin + url.pathname).toBe(
      'http://www.law.go.kr/DRF/lawSearch.do',
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      OC: 'KEY',
      target: 'eflaw',
      type: 'JSON',
      search: '1',
      query: '건축법',
      page: '2',
      display: '100',
      nw: '2,3',
    })
  })
})

describe('법령 검색 범위와 결과', () => {
  it('본문 검색이면 search=2로 조회한다', () => {
    const {searchParams} = new URL(
      lawSearchUrl(
        {keyword: '일조', searchScope: 'BODY', currentPage: 1, pageSize: 20},
        'KEY',
      ),
    )
    expect(searchParams.get('search')).toBe('2')
  })

  it('검색 결과에 인증키가 든 상세링크를 싣지 않는다', () => {
    const summary = toLawSummary(ITEM)
    expect(summary).toMatchObject({
      lawSerialNo: '286805',
      effectiveDate: '2027-06-17',
      sourceUrl:
        'https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286805&efYd=20270617',
    })
    expect(JSON.stringify(summary)).not.toContain('KEY')
  })
})

describe('toLawSearchPage', () => {
  const search = (law?: unknown, totalCnt = '1') => ({
    LawSearch: {resultCode: '00', resultMsg: 'success', totalCnt, law},
  })

  it('법령 목록과 전체 건수를 꺼낸다', () => {
    expect(toLawSearchPage(search([ITEM, ITEM], '150'))).toEqual({
      totalCount: 150,
      items: [ITEM, ITEM],
    })
  })

  it('결과가 한 건이라 객체로 오면 배열로 감싼다', () => {
    expect(toLawSearchPage(search(ITEM)).items).toEqual([ITEM])
  })

  it('결과가 없어 law가 없으면 빈 목록이다', () => {
    expect(toLawSearchPage(search(undefined, '0'))).toEqual({
      totalCount: 0,
      items: [],
    })
  })

  it('인증 실패처럼 result로 오류가 오면 법제처 메시지를 그대로 담아 던진다', () => {
    expect(() =>
      toLawSearchPage({
        result: '사용자 정보 검증에 실패하였습니다.',
        msg: 'IP주소를 등록해 주세요.',
      }),
    ).toThrow(
      new LawResultError(
        '사용자 정보 검증에 실패하였습니다. IP주소를 등록해 주세요.',
      ),
    )
  })

  it('resultCode가 00이 아니면 결과 오류를 던진다', () => {
    expect(() =>
      toLawSearchPage({LawSearch: {resultCode: '99', resultMsg: '오류'}}),
    ).toThrow(LawResultError)
  })

  it('LawSearch가 없거나 전체 건수가 숫자가 아니면 응답 형식 오류를 던진다', () => {
    expect(() => toLawSearchPage(null)).toThrow(LawResponseError)
    expect(() => toLawSearchPage(search([], 'abc'))).toThrow(LawResponseError)
  })
})

describe('lawDetailUrl', () => {
  it('본문 조회(lawService.do)에 MST·시행일자(YYYYMMDD)를 붙인다', () => {
    const url = new URL(
      lawDetailUrl({lawSerialNo: '270351', effectiveDate: '20260101'}, 'KEY'),
    )

    expect(url.origin + url.pathname).toBe(
      'http://www.law.go.kr/DRF/lawService.do',
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      OC: 'KEY',
      target: 'eflaw',
      type: 'JSON',
      MST: '270351',
      efYd: '20260101',
    })
  })

  it('lawSerialNo 없이 lawId·effectiveDate만 주면 ID·efYd로 조회하고 MST는 붙이지 않는다', () => {
    const {searchParams} = new URL(
      lawDetailUrl({lawId: '001823', effectiveDate: '20260101'}, 'KEY'),
    )

    expect(Object.fromEntries(searchParams)).toEqual({
      OC: 'KEY',
      target: 'eflaw',
      type: 'JSON',
      ID: '001823',
      efYd: '20260101',
    })
  })

  it('lawId만 주면 ID만 붙여 현행 버전을 조회한다', () => {
    const {searchParams} = new URL(lawDetailUrl({lawId: '001823'}, 'KEY'))

    expect(searchParams.get('ID')).toBe('001823')
    expect(searchParams.has('MST')).toBe(false)
    expect(searchParams.has('efYd')).toBe(false)
  })

  it('조 번호가 있으면 JO로 넘기고 없으면 붙이지 않는다', () => {
    const base = {lawSerialNo: '1', effectiveDate: '20260101'}

    expect(
      new URL(
        lawDetailUrl({...base, articleNumber: '000202'}, 'K'),
      ).searchParams.get('JO'),
    ).toBe('000202')
    expect(new URL(lawDetailUrl(base, 'K')).searchParams.has('JO')).toBe(false)
  })
})

describe('toLawDetail', () => {
  it('JSON 객체 응답은 그대로 돌려준다', () => {
    expect(toLawDetail({법령: {법령ID: '1'}})).toEqual({법령: {법령ID: '1'}})
  })

  it('status 200의 HTML 오류 페이지면 제목을 담아 던진다', () => {
    const html =
      '<html><body><h2>미신청된 목록/본문에 대한 접근입니다.</h2><p>문의</p></body></html>'

    expect(() => toLawDetail(html)).toThrow(
      new LawResultError(
        '미신청된 목록/본문에 대한 접근입니다. (신청이 되어 있다면 법령일련번호와 시행일자가 같은 버전인지 확인하세요)',
      ),
    )
  })

  it('법령 없이 빈 객체가 오면 법령을 찾지 못했다고 던진다', () => {
    expect(() => toLawDetail({})).toThrow(LawNotFoundError)
  })

  it('result로 오류가 오면 법제처 메시지를 담아 던진다', () => {
    expect(() =>
      toLawDetail({
        result: '사용자 정보 검증에 실패하였습니다.',
        msg: 'IP 등록',
      }),
    ).toThrow(new LawResultError('사용자 정보 검증에 실패하였습니다. IP 등록'))
  })

  it('객체가 아니면 응답 형식 오류를 던진다', () => {
    expect(() => toLawDetail(null)).toThrow(LawResponseError)
    expect(() => toLawDetail([])).toThrow(LawResponseError)
  })
})
