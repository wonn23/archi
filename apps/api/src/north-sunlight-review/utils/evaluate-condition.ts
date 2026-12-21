/**
 * building_ordinance_clause의 조건식을 참·거짓·미정 셋 중 하나로 평가한다.
 * 사실이 없거나 사람이 확인해야 하는 조건(manual)은 미정이다. 수치 비교는 decimal.js로 한다.
 */
import Decimal from 'decimal.js'
import type {
  ClauseCondition,
  ClauseFact,
} from '@/regulation-limits/seed/building-ordinances/clause'

export type Truth = 'TRUE' | 'FALSE' | 'UNKNOWN'

/** 조건을 평가할 사실. 모르는 사실은 넣지 않는다 */
export type Facts = Partial<Record<ClauseFact, string | string[]>>

/** 상위 용도에 속하는 세부 용도. 조례가 '공동주택'이라고만 쓴 경우 아파트·다세대주택 등도 해당한다 */
const USE_GROUPS: Record<string, string[]> = {
  공동주택: ['아파트', '연립주택', '다세대주택', '기숙사'],
  단독주택: ['단독주택', '다중주택', '다가구주택', '공관'],
  주택: [
    '단독주택',
    '다중주택',
    '다가구주택',
    '공관',
    '아파트',
    '연립주택',
    '다세대주택',
    '기숙사',
  ],
}

const matchesUse = (use: string, value: string) =>
  use === value || (USE_GROUPS[value] ?? []).includes(use)

// 용도지역은 '일반주거지역'처럼 상위 표기로 쓴 조례가 있어 포함 관계로 본다
const matchesZone = (zone: string, value: string) => zone.includes(value)

const exact = (left: string, right: string) => left === right

const not = (truth: Truth): Truth =>
  truth === 'UNKNOWN' ? 'UNKNOWN' : truth === 'TRUE' ? 'FALSE' : 'TRUE'

/** 분수('3/10')도 받는 10진 값 */
const toDecimal = (value: string) => {
  const [numerator, denominator = '1'] = value.split('/')
  return new Decimal(numerator).div(denominator)
}

const NUMERIC_OPS = {
  LT: (left: Decimal, right: Decimal) => left.lt(right),
  LTE: (left: Decimal, right: Decimal) => left.lte(right),
  GT: (left: Decimal, right: Decimal) => left.gt(right),
  GTE: (left: Decimal, right: Decimal) => left.gte(right),
}

const evaluateFact = (
  condition: Extract<ClauseCondition, {fact: ClauseFact}>,
  facts: Facts,
): Truth => {
  const {fact, op, value} = condition
  const actual = facts[fact]
  if (actual === undefined) return 'UNKNOWN'
  const actuals = Array.isArray(actual) ? actual : [actual]
  if (actuals.length === 0) return 'UNKNOWN'
  const expected = Array.isArray(value) ? value : [value]
  if (op === 'IN' || op === 'EQ') {
    const match =
      fact === 'BUILDING_USE'
        ? matchesUse
        : fact === 'ZONE'
          ? matchesZone
          : exact
    return actuals.some((item) =>
      expected.some((target) => match(item, target)),
    )
      ? 'TRUE'
      : 'FALSE'
  }
  return NUMERIC_OPS[op](toDecimal(actuals[0]), toDecimal(expected[0]))
    ? 'TRUE'
    : 'FALSE'
}

export const evaluateCondition = (
  condition: ClauseCondition | null,
  facts: Facts,
): Truth => {
  if (condition === null) return 'TRUE'
  if ('all' in condition) {
    const results = condition.all.map((child) =>
      evaluateCondition(child, facts),
    )
    if (results.includes('FALSE')) return 'FALSE'
    return results.includes('UNKNOWN') ? 'UNKNOWN' : 'TRUE'
  }
  if ('any' in condition) {
    const results = condition.any.map((child) =>
      evaluateCondition(child, facts),
    )
    if (results.includes('TRUE')) return 'TRUE'
    return results.includes('UNKNOWN') ? 'UNKNOWN' : 'FALSE'
  }
  if ('not' in condition) return not(evaluateCondition(condition.not, facts))
  if ('manual' in condition) return 'UNKNOWN'
  return evaluateFact(condition, facts)
}

/** 사람이 확인해야 하는 조건의 문장을 모은다(검토 사유로 보여 준다) */
export const manualConditions = (
  condition: ClauseCondition | null,
): string[] => {
  if (condition === null) return []
  if ('all' in condition) return condition.all.flatMap(manualConditions)
  if ('any' in condition) return condition.any.flatMap(manualConditions)
  if ('not' in condition) return manualConditions(condition.not)
  if ('manual' in condition) return [condition.manual]
  return []
}
