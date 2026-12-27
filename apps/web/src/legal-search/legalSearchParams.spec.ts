import {describe, expect, it} from 'vitest'
import {
  type LegalSearchState,
  readSearchState,
  writeSearchState,
} from './legalSearchParams'

const DEFAULTS: LegalSearchState = {
  keyword: '',
  searchScope: 'LAW_NAME',
  tab: 'laws',
  page: 1,
  includesUpcoming: false,
}

describe('검색 상태와 주소', () => {
  it('주소로 바꿨다가 읽으면 같은 상태다', () => {
    const state: LegalSearchState = {
      keyword: '강남구 주차장',
      searchScope: 'BODY',
      tab: 'ordinances',
      page: 3,
      includesUpcoming: true,
    }
    expect(readSearchState(writeSearchState(state))).toEqual(state)
  })

  it('기본값은 주소에 적지 않는다', () => {
    expect(writeSearchState({...DEFAULTS, keyword: '건축법'}).size).toBe(1)
  })

  it('모르는 값은 기본값으로 읽는다', () => {
    expect(
      readSearchState(new URLSearchParams('tab=x&page=-1&scope=z')),
    ).toEqual(DEFAULTS)
  })
})

describe('통합 개발 검색 진입', () => {
  it('DB 검색을 먼저 열고 검색어와 관할, 기준일을 이어받는다', () => {
    const params = new URLSearchParams('q=건폐율&area=5670000&asOf=2026-12-26')
    const initial = readSearchState(
      new URLSearchParams('source=db&' + params),
      true,
    )
    expect(initial.database).toEqual({
      jurisdiction: '5670000',
      asOf: '2026-12-26',
    })
    expect(readSearchState(writeSearchState(initial, true), true)).toEqual(
      initial,
    )
    expect(readSearchState(new URLSearchParams(), true).database?.asOf).toMatch(
      /^\d{4}-\d{2}-\d{2}$/,
    )
    expect(readSearchState(params).database).toBeUndefined()
  })
  it('기존 검색으로 전환한 뒤에도 선택과 검색 조건을 복원한다', () => {
    const state: LegalSearchState = {
      ...DEFAULTS,
      keyword: '주차장',
      tab: 'ordinances',
      page: 2,
    }
    const params = writeSearchState(state, true)
    expect(params.get('source')).toBe('provider')
    expect(readSearchState(params, true)).toEqual(state)
  })
})

it.each([
  'tab=ordinances',
  'scope=body',
  'page=2',
  'upcoming=1',
  'q=건폐율',
  'q=',
  'tab=interpretations&scope=body&q=주차장&page=3&upcoming=1',
])('기존 검색 링크 %s의 조건은 통합 개발에서도 유지한다', (query) => {
  const params = new URLSearchParams(query)
  expect(readSearchState(params, true)).toEqual(readSearchState(params))
  expect(readSearchState(params, true).database).toBeUndefined()
  params.set('source', 'db')
  expect(readSearchState(params, true).database).toBeDefined()
})
