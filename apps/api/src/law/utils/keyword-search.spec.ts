import {describe, expect, it} from 'vitest'
import {
  MAX_CANDIDATE_COUNT,
  planKeywordSearch,
  toKeywordSearchSql,
} from './keyword-search'

const TOTAL = 90_000

describe('planKeywordSearch', () => {
  it('드문 낱말로만 후보를 고르고, 흔한 낱말도 점수는 매긴다', () => {
    const plan = planKeywordSearch(
      [
        {word: '설치', count: 26_000},
        {word: '셔터', count: 20},
        {word: '방화', count: 800},
      ],
      TOTAL,
    )

    expect(plan).toMatchObject({
      candidateWords: ['셔터', '방화'],
      needsAll: false,
      words: ['셔터', '방화', '설치'],
    })
    const [shutter = 0, fire = 0, install = 0] = plan?.weights ?? []
    expect(shutter).toBeGreaterThan(fire)
    expect(fire).toBeGreaterThan(install)
    expect(install).toBeGreaterThan(0)
  })

  it('드문 낱말을 더하다 정한 수를 넘으면 그 앞에서 멈춘다', () => {
    const half = MAX_CANDIDATE_COUNT / 2
    const plan = planKeywordSearch(
      [
        {word: '가', count: half},
        {word: '나', count: half},
        {word: '다', count: half},
      ],
      TOTAL,
    )

    expect(plan?.candidateWords).toEqual(['가', '나'])
  })

  it('흔한 낱말뿐이면 모두 든 조각만 후보로 삼는다', () => {
    const plan = planKeywordSearch(
      [
        {word: '설치', count: 26_000},
        {word: '건축', count: 31_000},
      ],
      TOTAL,
    )

    expect(plan).toMatchObject({
      candidateWords: ['설치', '건축'],
      needsAll: true,
    })
  })

  it('어느 조각에도 없는 낱말은 빼고, 남는 것이 없으면 null이다', () => {
    const missing = {word: '없음', count: 0}

    expect(
      planKeywordSearch([missing, {word: '농막', count: 9}], TOTAL)?.words,
    ).toEqual(['농막'])
    expect(planKeywordSearch([missing], TOTAL)).toBeNull()
  })
})

describe('toKeywordSearchSql', () => {
  it('모두 든 조각을 찾을 때만 너무 많은지 본다', () => {
    expect(toKeywordSearchSql(true)).toContain(`<= ${MAX_CANDIDATE_COUNT}`)
    expect(toKeywordSearchSql(false)).not.toContain(`${MAX_CANDIDATE_COUNT}`)
  })
})
