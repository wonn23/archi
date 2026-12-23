import {describe, expect, it} from 'vitest'
import {BUILDING_ORDINANCE_CLAUSE_SEEDS} from './building-ordinances/clauses'
import {dayBefore, planClauseSeed} from './plan-clause-seed'

const seed = BUILDING_ORDINANCE_CLAUSE_SEEDS[0]

describe('planClauseSeed', () => {
  it('없는 레코드는 넣고, 같은 레코드는 그대로 둔다', () => {
    expect(planClauseSeed([seed], []).inserts).toEqual([seed])
    expect(planClauseSeed([seed], [{...seed, id: '1'}])).toEqual({
      inserts: [],
      updates: [],
      closes: [],
    })
  })

  it('내용이 다른 초안은 고치고, 사람이 대조한 행은 건드리지 않는다', () => {
    const stored = {...seed, id: '1', sourceText: '옛 원문'}
    const draft = planClauseSeed(
      [seed],
      [{...stored, verificationStatus: '초안'}],
    )
    expect(draft.updates).toMatchObject([
      {id: '1', content: {sourceText: seed.sourceText}},
    ])
    const checked = planClauseSeed(
      [seed],
      [{...stored, verificationStatus: '원문대조'}],
    )
    expect(checked.updates).toEqual([])
  })

  it('새 버전이 들어오면 옛 버전을 새 시행일 전날로 닫는다', () => {
    const old = {...seed, id: '1', officialId: '1', effectiveFrom: '2000-01-01'}
    const {inserts, closes} = planClauseSeed([seed], [old])
    expect(inserts).toHaveLength(1)
    expect(closes).toEqual([
      {id: '1', effectiveTo: dayBefore(seed.effectiveFrom)},
    ])
  })
})

describe('dayBefore', () => {
  it('달과 해가 바뀌는 날의 전날', () => {
    expect(dayBefore('2026-03-01')).toBe('2026-02-28')
    expect(dayBefore('2027-01-01')).toBe('2026-12-31')
  })
})
