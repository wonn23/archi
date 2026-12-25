import {describe, expect, it} from 'vitest'
import type {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {selectCollectedClauses} from './utils/collected-clauses'

const clause = (
  over: Partial<BuildingOrdinanceClause>,
): BuildingOrdinanceClause => ({
  id: '1',
  jurisdiction: '경상북도 김천시',
  ordinanceTitle: '김천시 도시계획 조례',
  officialId: '1',
  promulgationNo: '1',
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  article: '별표 3',
  kind: '한도',
  metric: '최고층수',
  delegatedBy: [],
  citesRepealedProvision: false,
  scope: null,
  condition: null,
  effect: null,
  obligation: '필수',
  sourceText: '원문',
  sourceUrl: 'https://www.law.go.kr',
  verificationStatus: '초안',
  extractedBy: 'AI',
  note: null,
  createdAt: new Date(),
  ...over,
})

const SITE = {
  address: '경상북도 김천시 평화동',
  zones: ['제1종일반주거지역'],
  planNames: ['도시지역', '제1종일반주거지역', '자연경관지구'],
  referenceDate: '2026-12-23',
}

const select = (over: Partial<BuildingOrdinanceClause>, site = SITE) =>
  selectCollectedClauses([clause(over)], site, [])

describe('selectCollectedClauses', () => {
  it.each([['제1종일반주거지역'], ['일반주거지역']])(
    '용도지역이 같거나 상위 구분(%s)이면 고르고 검증 상태를 그대로 싣는다',
    (zone) => {
      expect(select({scope: {zones: [zone]}})).toMatchObject([
        {
          verificationStatus: '초안',
          matchedBy: ['대지의 용도지역: 제1종일반주거지역'],
        },
      ])
    },
  )

  it.each([['보전녹지지역'], ['전용주거지역'], ['제2종일반주거지역']])(
    '다른 용도지역(%s) 조문은 고르지 않는다',
    (zone) => {
      expect(select({scope: {zones: [zone]}})).toEqual([])
    },
  )

  it.each([
    ['자연경관지구', 1],
    ['경관지구', 1],
    ['제1종자연경관지구', 1],
    ['특화경관지구', 0],
    ['자연취락지구', 0],
    ['맞벽건축', 0],
    ['가로구역별최고높이지정구역', 1],
  ])('지구가 %s인 조문은 %i건이다', (siteType, count) => {
    expect(select({scope: {siteTypes: [siteType]}})).toHaveLength(count)
  })

  it('용도지역과 지구가 함께 있으면 둘 다 맞아야 한다', () => {
    const scope = {zones: ['일반주거지역'], siteTypes: ['고도지구']}
    expect(select({scope})).toEqual([])
  })

  it('폐기됐거나 기준일에 시행 중이 아닌 조문은 뺀다', () => {
    expect(select({verificationStatus: '폐기'})).toEqual([])
    expect(select({effectiveFrom: '2026-12-24'})).toEqual([])
    expect(select({effectiveTo: '2026-12-22'})).toEqual([])
  })

  it('이미 보여 주는 건축 조례의 조는 뺀다', () => {
    const clauses = [
      clause({
        id: '1',
        ordinanceTitle: '김천시 건축 조례',
        article: '제36조제1항',
      }),
      clause({
        id: '2',
        ordinanceTitle: '김천시 건축 조례',
        article: '제35조제1항',
      }),
    ]
    const shown = [{title: '김천시 건축조례', article: '제36조'}]
    expect(
      selectCollectedClauses(clauses, SITE, shown).map(({id}) => id),
    ).toEqual(['2'])
  })

  it('조례 종류마다 가장 좁은 관할만 쓴다', () => {
    const clauses = [
      clause({
        id: '1',
        jurisdiction: '인천광역시',
        ordinanceTitle: '인천광역시 도시계획 조례',
      }),
      clause({
        id: '2',
        jurisdiction: '인천광역시',
        ordinanceTitle: '인천광역시 건축 조례',
      }),
      clause({
        id: '3',
        jurisdiction: '인천광역시 강화군',
        ordinanceTitle: '강화군 건축 조례',
      }),
    ]
    const site = {...SITE, address: '인천광역시 강화군 강화읍 관청리'}
    expect(
      selectCollectedClauses(clauses, site, [])
        .map(({id}) => id)
        .sort(),
    ).toEqual(['1', '3'])
  })

  it('조문의 종류와 층수·높이 상한을 숫자로 준다', () => {
    expect(select({effect: {maxFloors: '3'}})).toMatchObject([
      {kind: '한도', maxFloors: '3', maxHeightM: null},
    ])
    expect(
      select({kind: '조건부한도', effect: {maxHeightM: '12'}}),
    ).toMatchObject([
      {kind: '조건부한도', maxFloors: null, maxHeightM: '12'},
    ])
    expect(select({effect: null})).toMatchObject([
      {maxFloors: null, maxHeightM: null},
    ])
  })
})
