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
