import {describe, expect, it} from 'vitest'
import type {Rule} from '@/legal/rules/entities/rule.entity'
import {toFlatRule, type RuleDetail} from './flat-rule'

const detail = (rule: object): RuleDetail & {distanceM: string} => ({
  ruleId: '7',
  distanceM: '3.00',
  rule: {
    id: '7',
    ruleType: '대지안의공지',
    jurisdiction: '경상북도 김천시',
    sourceText: null,
    ...rule,
  } as unknown as Rule,
})

describe('toFlatRule', () => {
  it('공통 정보와 값을 한 객체로 합치고 규칙 ID를 id로 준다', () => {
    const flat = toFlatRule(detail({}))
    expect(flat).toMatchObject({
      id: '7',
      distanceM: '3.00',
      jurisdiction: '경상북도 김천시',
      sourceText: '',
      provisionId: null,
    })
    expect(flat).not.toHaveProperty('rule')
    expect(flat).not.toHaveProperty('ruleId')
  })

  it('근거가 여럿이면 수치가 적힌 조문만 provisionId로 준다', () => {
    const provisions = [
      {role: '예외', provisionId: '1'},
      {role: '직접', provisionId: '2'},
    ]
    expect(toFlatRule(detail({provisions})).provisionId).toBe('2')
  })
})
