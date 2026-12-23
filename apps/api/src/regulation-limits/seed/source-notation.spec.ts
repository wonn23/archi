import {describe, expect, it} from 'vitest'
import type {RegulationLimitRuleSeed} from './seed-types'
import {findSourceNotationChanges} from './source-notation'

const SEED: RegulationLimitRuleSeed = {
  metric: '용적률',
  zoningDistrict: '일반상업지역',
  authorityLevel: '조례',
  jurisdiction: '경상북도 포항시',
  maxPercent: '1300',
  minPercent: null,
  conditionFlag: null,
  conditionNote: null,
  provisos: [],
  sourceTitle: '포항시 도시계획 조례',
  sourceArticle: '제26조제1항제8호',
  sourceUrl: 'https://www.law.go.kr/',
  sourceText: '8. 일반상업지역 : 1천300퍼센트 이하',
  officialId: '1',
  promulgationNo: '1',
  effectiveFrom: '2025-02-26',
}

const STORED = {
  ...SEED,
  id: '7',
  maxPercent: '1300.000',
  sourceText: '8. 일반상업지역 : 1300퍼센트 이하',
  verificationStatus: '원문대조' as const,
}

describe('findSourceNotationChanges', () => {
  it('수치·조건이 같으면 조문 위치와 원문만 시드에 맞춘다', () => {
    const {sourceArticle, sourceText, provisos} = SEED
    expect(findSourceNotationChanges([SEED], [STORED])).toEqual({
      changes: [{id: '7', sourceArticle, sourceText, provisos}],
      mismatched: [],
    })
  })

  it('이미 같으면 고칠 것이 없다', () => {
    const stored = {...STORED, sourceText: SEED.sourceText}
    expect(findSourceNotationChanges([SEED], [stored]).changes).toEqual([])
  })

  it('수치나 조건이 시드와 다르면 고치지 않고 알린다', () => {
    for (const overrides of [
      {maxPercent: '1200.000'},
      {conditionNote: '다만, 500퍼센트 이하'},
    ]) {
      const stored = {...STORED, ...overrides}
      expect(findSourceNotationChanges([SEED], [stored])).toEqual({
        changes: [],
        mismatched: [stored],
      })
    }
  })

  it('단서 안내만 달라도 시드에 맞춘다', () => {
    const {sourceArticle, sourceText} = SEED
    const provisos = [
      {
        kind: '한도변경' as const,
        condition: '취락지구',
        maxPercent: '1400',
        sourceText: '단서',
      },
    ]
    const stored = {...STORED, sourceText}
    expect(
      findSourceNotationChanges([{...SEED, provisos}], [stored]).changes,
    ).toEqual([{id: '7', sourceArticle, sourceText, provisos}])
  })

  it('사람이 승인한 규칙은 고치지 않는다', () => {
    const stored = {...STORED, verificationStatus: '승인' as const}
    expect(findSourceNotationChanges([SEED], [stored])).toEqual({
      changes: [],
      mismatched: [],
    })
  })
})
