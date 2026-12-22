import {stripOuterParentheses} from '@/regulation-limits/conditionNote'
import {describe, expect, it} from 'vitest'

describe('stripOuterParentheses', () => {
  it('문장 전체를 감싼 괄호를 벗긴다', () => {
    expect(stripOuterParentheses('(학교는 100퍼센트 이하로 한다)')).toBe(
      '학교는 100퍼센트 이하로 한다',
    )
  })

  it('안쪽 괄호는 그대로 둔다', () => {
    expect(stripOuterParentheses('(별표 1(제2호)의 경우)')).toBe(
      '별표 1(제2호)의 경우',
    )
  })

  it('앞부분만 괄호이면 벗기지 않는다', () => {
    expect(stripOuterParentheses('(가) 첫째, (나) 둘째')).toBe(
      '(가) 첫째, (나) 둘째',
    )
  })

  it('괄호가 없으면 그대로 둔다', () => {
    expect(stripOuterParentheses('성장관리계획구역')).toBe('성장관리계획구역')
  })
})
