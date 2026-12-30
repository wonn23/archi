import type {ReviewItem} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {applyRuleState} from './apply-rule-state'
import {CHANGED, toCurrentRule} from './current-rule.fixture'

const REVIEW = {
  applicability: '해당',
  headline: '3m 이상',
  conclusions: ['3m 이상 띄움'],
  reasons: ['기존 사유'],
} as unknown as ReviewItem

describe('applyRuleState', () => {
  it('개별 초안은 미리보기에서만 참고 문구를 남기고 확정하지 않는다', () => {
    const draft = toCurrentRule({reviewStatus: '초안', preview: true})
    expect(applyRuleState(REVIEW, [draft])).toMatchObject({
      applicability: '확인필요',
      headline: null,
      conclusions: [expect.stringContaining('참고값'), '3m 이상 띄움'],
    })
    expect(
      applyRuleState(REVIEW, [{...draft, preview: false}]).conclusions,
    ).toEqual([])
  })

  it('근거 조문이 그대로면 결과를 바꾸지 않고, 초안을 썼는지만 붙인다', () => {
    expect(applyRuleState(REVIEW, [toCurrentRule()])).toEqual({
      ...REVIEW,
      usesDraftRules: false,
    })
    const draft = toCurrentRule({status: '초안'})
    expect(applyRuleState(REVIEW, [draft]).usesDraftRules).toBe(true)
  })

  it('결과를 정한 규칙의 근거 조문이 바뀌었으면 확인필요로 두고 계산값은 참고로 남긴다', () => {
    const item = applyRuleState(REVIEW, [toCurrentRule({revision: CHANGED})])
    expect(item).toMatchObject({applicability: '확인필요', headline: null})
    expect(item.conclusions).toEqual([
      '아래는 규칙을 만들 때의 조문으로 계산한 참고값입니다.',
      '3m 이상 띄움',
    ])
    expect(item.reasons[0]).toContain('김천시 건축 조례 별표 4')
    expect(item.reasons[1]).toBe('기존 사유')
  })

  it('나중에 공포된 버전으로 만든 규칙이면 두 버전을 밝힌다', () => {
    const rule = toCurrentRule({
      revision: {...CHANGED, result: '삭제됨'},
      promulgationNo: '1673',
      effectiveFrom: '2026-01-01',
      overtakenBasis: {promulgationNo: '1692', effectiveFrom: '2025-12-26'},
    })
    const [reason] = applyRuleState(REVIEW, [rule]).reasons
    expect(reason).toContain('제1692호(2025-12-26 시행)')
    expect(reason).toContain('제1673호(2026-01-01 시행)')
    expect(reason).not.toContain('삭제됨')
  })

  it('비교로만 보여 주는 규칙이 바뀌었으면 결과를 그대로 둔다', () => {
    const decree = toCurrentRule({regionCode: '', revision: CHANGED})
    const item = applyRuleState(REVIEW, [toCurrentRule()], [decree])
    expect(item.applicability).toBe('해당')
  })
})
