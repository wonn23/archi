import {describe, expect, it} from 'vitest'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {
  markLatestPromulgated,
  type OrdinanceSearchItem,
  toOrdinanceDetail,
  toOrdinanceDetailUrl,
  toOrdinanceEntity,
  toOrdinanceSearchPage,
  toOrdinanceSearchUrl,
  toOrdinanceSummary,
} from '@/ordinance/utils/ordinance'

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
      type: 'JSON',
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

describe('toOrdinanceEntity', () => {
  it('응답 한 건을 엔티티 값으로 바꾼다', () => {
    expect(toOrdinanceEntity(item())).toEqual({
      ordinanceId: '2063275',
      ordinanceSerialNo: '1817427',
      name: '부산광역시 사상구 도시계획 조례',
      fieldName: '제5장 맑은도시',
      kindName: '조례',
      localGovernmentName: '부산광역시 사상구',
      promulgationNo: '1130',
      revisionType: '일부개정',
      referenceDataType: '1',
      promulgationDate: '2023-06-08',
      effectiveDate: '2023-06-08',
      detailPath:
        '/DRF/lawService.do?target=ordin&MST=1817427&type=HTML&mobileYn=',
    })
  })

  it('빈 분야명은 null로 저장한다', () => {
    expect(toOrdinanceEntity(item({자치법규분야명: ' '}))).toMatchObject({
      fieldName: null,
    })
  })
})

describe('markLatestPromulgated', () => {
  const version = (자치법규일련번호: string, 공포일자: string) =>
    toOrdinanceEntity(item({자치법규일련번호, 공포일자}))
  const marksOf = (versions: ReturnType<typeof markLatestPromulgated>) =>
    versions.map(({ordinanceSerialNo, isLatestPromulgated}) => [
      ordinanceSerialNo,
      isLatestPromulgated,
    ])

  it('최신공포본만 true로 하고, 전체버전에 함께 들어 있는 최신공포본은 한 번만 넣는다', () => {
    const latest = version('3', '20260101')
    expect(
      marksOf(
        markLatestPromulgated([latest], [version('2', '20250101'), latest]),
      ),
    ).toEqual([
      ['3', true],
      ['2', false],
    ])
  })

  it('참조데이터구분이 1이어도 최신공포본 조회 결과가 아니면 false다', () => {
    expect(
      marksOf(
        markLatestPromulgated(
          [version('3', '20260101')],
          [toOrdinanceEntity(item({참조데이터구분: '1'}))],
        ),
      ),
    ).toEqual([
      ['3', true],
      ['1817427', false],
    ])
  })

  it('같은 자치법규가 둘 이상이면 공포일, 일련번호 순으로 가장 늦은 하나만 true다', () => {
    expect(
      marksOf(
        markLatestPromulgated(
          [
            version('999', '20260101'),
            version('1000', '20260101'),
            version('2000', '20250101'),
          ],
          [],
        ),
      ),
    ).toEqual([
      ['999', false],
      ['1000', true],
      ['2000', false],
    ])
  })
})
