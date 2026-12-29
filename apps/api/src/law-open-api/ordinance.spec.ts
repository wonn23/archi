import {describe, expect, it} from 'vitest'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {
  type OrdinanceSearchItem,
  toOrdinanceDetail,
  toOrdinanceDetailUrl,
  toOrdinanceVersion,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
  toOrdinanceSummary,
} from '@/law-open-api/utils/ordinance'

const item = (
  overrides: Partial<OrdinanceSearchItem> = {},
): OrdinanceSearchItem => ({
  id: '1',
  자치법규ID: '2063275',
  자치법규일련번호: '1817427',
  자치법규명: '부산광역시 사상구 도시계획 조례',
  자치법규분야명: '제5장 맑은도시',
  자치법규종류: '조례',
  자치법규상세링크:
    '/DRF/lawService.do?OC=KEY&target=ordin&MST=1817427&type=HTML&mobileYn=',
  지자체기관명: '부산광역시 사상구',
  공포번호: '1130',
  제개정구분명: '일부개정',
  참조데이터구분: '1',
  시행일자: '20230608',
  공포일자: '20230608',
  ...overrides,
})

describe('toOrdinanceSearchUrl', () => {
  const base = {
    keyword: '도시',
    searchScope: 'LAW_NAME',
    versionScope: '최신공포본',
    currentPage: 2,
    pageSize: 100,
    sort: 'lasc',
  } as const

  it('전체버전은 nw=2로 조회한다', () => {
    const url = toOrdinanceSearchUrl({...base, versionScope: '전체버전'}, 'KEY')
    expect(new URL(url).searchParams.get('nw')).toBe('2')
  })

  it('자치법규(ordin) 목록 조회에 코드값을 붙이고 없는 값은 뺀다', () => {
    const url = new URL(toOrdinanceSearchUrl(base, 'KEY'))

    expect(url.origin + url.pathname).toBe(
      'http://www.law.go.kr/DRF/lawSearch.do',
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      OC: 'KEY',
      target: 'ordin',
      type: 'XML',
      nw: '1',
      search: '1',
      query: '도시',
      display: '100',
      page: '2',
      sort: 'lasc',
    })
  })

  it('지자체·종류·일자 범위를 org·sborg·knd·efYd·ancYd로 넘긴다', () => {
    const {searchParams} = new URL(
      toOrdinanceSearchUrl(
        {
          ...base,
          orgCode: '6110000',
          subOrgCode: '3160000',
          kind: '30001',
          fieldCode: 1,
          effectiveFrom: '20260101',
          effectiveTo: '20261231',
        },
        'KEY',
      ),
    )

    expect(searchParams.get('org')).toBe('6110000')
    expect(searchParams.get('sborg')).toBe('3160000')
    expect(searchParams.get('knd')).toBe('30001')
    expect(searchParams.get('ordinFd')).toBe('1')
    expect(searchParams.get('efYd')).toBe('20260101~20261231')
    expect(searchParams.has('ancYd')).toBe(false)
  })
})

describe('toOrdinanceDetailUrl', () => {
  it('자치법규ID나 일련번호를 ID·MST로 넘기고 없는 값은 뺀다', () => {
    const {searchParams} = new URL(
      toOrdinanceDetailUrl({ordinanceSerialNo: '2001'}, 'KEY'),
    )

    expect(Object.fromEntries(searchParams)).toEqual({
      OC: 'KEY',
      target: 'ordin',
      type: 'JSON',
      MST: '2001',
    })
  })
})

describe('toOrdinanceSearchPage', () => {
  it('전체 건수와 목록을 꺼낸다', () => {
    const page = toOrdinanceSearchPage({
      OrdinSearch: {resultCode: '00', totalCnt: '2', law: [item(), item()]},
    })

    expect(page.totalCount).toBe(2)
    expect(page.items).toHaveLength(2)
  })

  it('결과가 한 건이라 객체로 오면 배열로 감싼다', () => {
    const page = toOrdinanceSearchPage({
      OrdinSearch: {resultCode: '00', totalCnt: '1', law: item()},
    })

    expect(page.items).toEqual([item()])
  })

  it('검색어의 숫자가 강조돼 온 공포번호를 원래 순서대로 읽는다', () => {
    const toLaw = (promulgationNo: string) =>
      `<law id="1"><자치법규명><![CDATA[청도군 군계획 조례 [제명개정 2020. 10. 5.]]]></자치법규명><공포번호>${promulgationNo}</공포번호></law>`
    const strong = (digits: string) =>
      `<strong class="tbl_tx_type">${digits}</strong>`
    const {items} = toOrdinanceSearchPage(
      `<?xml version="1.0" encoding="UTF-8"?><OrdinSearch><totalCnt>4</totalCnt><resultCode>00</resultCode>${[
        `268${strong('5')}`,
        `${strong('5')}268`,
        `2${strong('10')}2`,
        '0085',
      ]
        .map(toLaw)
        .join('')}</OrdinSearch>`,
    )

    expect(items.map((one) => one.공포번호)).toEqual([
      '2685',
      '5268',
      '2102',
      '0085',
    ])
    expect(items[0].자치법규명).toBe(
      '청도군 군계획 조례 [제명개정 2020. 10. 5.]',
    )
  })

  it('XML로 온 인증 오류도 법제처 메시지를 담아 던진다', () => {
    expect(() =>
      toOrdinanceSearchPage(
        '<?xml version="1.0" encoding="UTF-8"?><Response><result>검증 실패</result><msg>확인</msg></Response>',
      ),
    ).toThrow(new LawResultError('검증 실패 확인'))
  })

  it('결과가 없으면 빈 목록이다', () => {
    expect(
      toOrdinanceSearchPage({OrdinSearch: {resultCode: '00', totalCnt: '0'}}),
    ).toEqual({totalCount: 0, items: []})
  })

  it('result로 오류가 오면 법제처 메시지를 담아 던진다', () => {
    expect(() =>
      toOrdinanceSearchPage({
        result: '사용자 정보 검증에 실패하였습니다.',
        msg: '확인',
      }),
    ).toThrow(LawResultError)
  })

  it('status 200의 HTML 오류 페이지면 제목을 담아 던진다', () => {
    expect(() =>
      toOrdinanceSearchPage('<html><h2>미신청된 접근입니다.</h2></html>'),
    ).toThrow(new LawResultError('미신청된 접근입니다.'))
  })

  it('OrdinSearch가 없으면 응답 형식 오류다', () => {
    expect(() => toOrdinanceSearchPage({})).toThrow(LawResponseError)
  })
})

describe('toOrdinanceDetail', () => {
  it('자치법규기본정보가 있으면 응답을 그대로 돌려준다', () => {
    const response = {
      LawService: {자치법규기본정보: {자치법규ID: '2254194'}, 조문: {조: []}},
    }

    expect(toOrdinanceDetail(response)).toEqual(response)
  })

  it('자치법규기본정보가 없으면 찾지 못했다고 던진다', () => {
    expect(() => toOrdinanceDetail({})).toThrow(LawNotFoundError)
    expect(() => toOrdinanceDetail({LawService: {}})).toThrow(LawNotFoundError)
  })

  it('객체가 아니면 응답 형식 오류다', () => {
    expect(() => toOrdinanceDetail(null)).toThrow(LawResponseError)
  })

  it('result로 오류가 오면 던진다', () => {
    expect(() => toOrdinanceDetail({result: '실패', msg: '확인'})).toThrow(
      LawResultError,
    )
  })
})

describe('toOrdinanceSummary', () => {
  it('검색 결과에 인증키가 든 상세링크를 싣지 않는다', () => {
    const summary = toOrdinanceSummary(item())
    expect(summary).toMatchObject({
      ordinanceSerialNo: '1817427',
      effectiveDate: '2023-06-08',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1817427',
    })
    expect(JSON.stringify(summary)).not.toContain('KEY')
  })
})

describe('toOrdinanceVersion', () => {
  it('응답 한 건을 legal_document의 값으로 바꾼다', () => {
    expect(toOrdinanceVersion(item())).toEqual({
      kind: '자치법규',
      sourceId: '2063275',
      serialNo: '1817427',
      name: '부산광역시 사상구 도시계획 조례',
      documentType: '조례',
      localGovernment: '부산광역시 사상구',
      promulgationNo: '1130',
      revisionType: '일부개정',
      promulgationDate: '2023-06-08',
      effectiveDate: '2023-06-08',
      sourceUrl:
        '/DRF/lawService.do?target=ordin&MST=1817427&type=HTML&mobileYn=',
    })
  })
})
