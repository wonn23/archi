import {describe, expect, it} from 'vitest'
import type {LegalReviewRequest} from '@archi/types'
import {questions} from './conditions'

const sample: LegalReviewRequest = {
  action: '신축',
  asOf: null,
  jurisdiction: null,
  zones: null,
  uses: null,
  refugeFloor: false,
  actualRoute: true,
  fireStructure: true,
  walkingDistanceM: 48,
  basement: false,
  floorNumber: 16,
  buildingFloors: 16,
  unitsOnFloor: 5,
  useLivingM2: 300,
  livingAreaM2: 300,
  floorUse: '공동주택',
}
const evaluate = (fields: Partial<LegalReviewRequest>) => {
  const input = {...sample, ...fields}
  const original = structuredClone(input)
  const rows = questions(input)
  expect(input).toEqual(original)
  const reason = (key: string) =>
    rows.find((c) => c.condition.startsWith(key))!.reason
  return {
    distance: reason('구조 단서'),
    kind: reason('피난계단 종류'),
    refs: rows.find((c) => c.condition === '중첩 검토')?.refs ?? [],
  }
}
describe('직통계단과 피난계단의 용도 분류', () => {
  it.each([
    '공동주택',
    '공동 주택',
    '공동주택(아파트)',
    '공 동 주 택 （ 아 파 트 ）',
    '아파트',
  ])('%s의 세 분기에서 같은 용도를 쓴다', (floorUse) => {
    for (const floorNumber of [10, 11, 15, 16]) {
      const {distance, kind, refs} = evaluate({floorUse, floorNumber})
      expect(distance).toContain(floorNumber === 16 ? '40 초과' : '50 미만')
      expect(kind.startsWith('특별피난계단')).toBe(floorNumber === 16)
      expect(refs).toContain('P112756')
    }
  })
  it.each(['공연장', '집회장', '관람장', '전시장'])(
    '%s의 지하 제외 경계를 구분한다',
    (name) => {
      for (const floorUse of [
        name,
        [...name].join(' '),
        '문화 및 집회시설(' + name + ')',
      ]) {
        for (const useAreaM2 of [null, 299.99, 300, 300.01]) {
          const {distance} = evaluate({
            floorUse,
            basement: true,
            floorNumber: -1,
            useLivingM2: null,
            useAreaM2,
          })
          expect(distance.includes('거리 단서 후보')).toBe(useAreaM2 === 299.99)
        }
      }
    },
  )
  it.each([
    '공동주택(기타)',
    '공동주택(아파트',
    '문화 및 집회시설',
    '미정',
    '공동주택/업무시설',
    null,
  ])('%s 미확인 시 완화와 종류를 유보한다', (floorUse) => {
    const {distance, kind, refs} = evaluate({floorUse})
    expect(distance).not.toContain('거리 단서 후보')
    expect(kind).toContain('유보')
    expect(refs).not.toContain('P112756')
  })
  it('전체 층수 결측과 층·면적·용도 상충을 확인한다', () => {
    for (const fields of [
      {buildingFloors: null},
      {buildingFloors: 15},
      {floorNumber: null},
      {basement: true},
      {basement: null},
      {livingAreaM2: 299.99},
      {useAreaM2: 299.99},
      {firstThreeUses: false},
    ]) {
      const {distance, kind} = evaluate(fields)
      expect(distance).toContain('적용 유보')
      expect(kind).toContain('유보')
    }
  })
})
