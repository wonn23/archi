import {describe, expect, it} from 'vitest'
import {plainToInstance} from 'class-transformer'
import {validateSync} from 'class-validator'
import type {LegalReviewRequest} from '@archi/types'
import type {Catalog} from './catalog'
import {ReviewDto} from './review.controller'
import {reviewZones} from './review-input'

const plan: LegalReviewRequest = {
  action: '신축',
  zones: ['A', 'B'],
  uses: ['주택', '상가'],
  jurisdiction: '5670000',
  asOf: '2026-12-26',
}
const routes = {
  A: {zone: '제1종일반주거지역'},
  B: {zone: '제2종일반주거지역'},
} as Catalog['routes']
describe('신축 입력 경계', () => {
  it.each([
    {zones: ['계획관리지역'], eligible: true},
    {zones: ['보전관리지역'], eligible: false},
    {zones: ['A'], eligible: false},
    {zones: null, eligible: false},
    {zones: ['계획관리지역', '보전관리지역'], eligible: false},
    {zones: ['보전관리지역', '계획관리지역'], eligible: false},
  ])('계획관리지역 하나일 때만 연혁을 조회한다 $zones', ({zones, eligible}) => {
    expect(reviewZones({...plan, zones}, routes).historyEligible).toBe(eligible)
  })
  it.each([
    ['상가', '합산'],
    ['합산', '주택'],
    [' 합산 '],
    ['합 산'],
    ['상가', ' 상가 '],
  ])('예약어·정규화 중복은 거부한다 %s', (...uses: string[]) => {
    expect(
      validateSync(plainToInstance(ReviewDto, {...plan, uses})).map(
        (e) => e.property,
      ),
    ).toContain('uses')
  })
  it.each([
    ['상가', '주택'],
    ['주택', '상가'],
  ])('일반 복합 용도 입력을 유지한다 %s', (...uses: string[]) => {
    expect(validateSync(plainToInstance(ReviewDto, {...plan, uses}))).toEqual(
      [],
    )
  })
  it.each(
    [undefined, null, [], [100], [100, 200, 300]].map((zoneAreasM2) => ({
      zoneAreasM2,
    })),
  )('면적 대응 미정 $zoneAreasM2', ({zoneAreasM2}) => {
    expect(reviewZones({...plan, zoneAreasM2}, routes)).toMatchObject({
      areas: null,
      needsAreas: true,
    })
  })
  it('약호와 정식 명칭의 중복은 면적을 합치지 않는다', () => {
    expect(
      reviewZones(
        {...plan, zones: ['A', routes.A.zone], zoneAreasM2: [400, 600]},
        routes,
      ),
    ).toMatchObject({areas: null, needsAreas: true})
  })
  it('역순 입력에서 지역별 면적 순서를 유지한다', () => {
    expect(
      reviewZones(
        {...plan, zones: [routes.B.zone, 'A'], zoneAreasM2: [600, 400]},
        routes,
      ).areas,
    ).toEqual([
      {zone: 'B', areaM2: 600},
      {zone: 'A', areaM2: 400},
    ])
  })
})
