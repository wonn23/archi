import {describe, expect, it} from 'vitest'
import {uniq} from 'lodash'
import {
  type ClauseCondition,
  decimalToFraction,
  HUMAN_CHECKED_VERSIONS,
  obligationOf,
} from './clause'
import {
  BUILDING_ORDINANCE_CLAUSE_SEEDS,
  UNRESOLVED_JURISDICTIONS,
} from './clauses'
import {HEIGHT_ORDINANCES} from './height'
import {heightClauses} from './height-clause'
import {isContinuous} from './parse-sunlight-article'
import type {SunlightTier} from './sunlight-rule'

const FACTS = [
  'BUILDING_FLOORS',
  'BUILDING_HEIGHT_M',
  'BUILDING_USE',
  'ZONE',
  'FIRST_FLOOR_LEVEL_M',
  'ROOF_PITCH',
  'ROAD_WIDTH_M',
  'SITE_TYPE',
]
const OPS = ['LT', 'LTE', 'GT', 'GTE', 'EQ', 'IN']
const DECIMAL = /^\d+(\.\d+)?$/
const FRACTION = /^\d+\/\d+$/

// 조건식이 all·any·not·fact·manual 중 하나의 모양인지 재귀로 본다. 어긋난 곳의 경로를 돌려준다
const invalidConditionPath = (
  condition: ClauseCondition,
  path = '$',
): string | null => {
  const keys = Object.keys(condition).sort().join(',')
  if ('all' in condition || 'any' in condition) {
    const children = 'all' in condition ? condition.all : condition.any
    if (keys !== 'all' && keys !== 'any') return path
    if (children.length === 0) return path
    return (
      children
        .map((child, index) => invalidConditionPath(child, `${path}[${index}]`))
        .find(Boolean) ?? null
    )
  }
  if ('not' in condition)
    return keys === 'not'
      ? invalidConditionPath(condition.not, `${path}.not`)
      : path
  if ('manual' in condition)
    return keys === 'manual' && condition.manual.trim() !== '' ? null : path
  const {fact, op, value} = condition
  const valid =
    keys === 'fact,op,value' &&
    FACTS.includes(fact) &&
    OPS.includes(op) &&
    (op === 'IN'
      ? Array.isArray(value) && value.length > 0
      : typeof value === 'string')
  return valid ? null : path
}

const tierValuesValid = (tiers: SunlightTier[]) =>
  tiers.every(
    ({heightFromM, heightToM, distance}) =>
      [heightFromM, heightToM].every(
        (value) => value === null || DECIMAL.test(value),
      ) &&
      (distance.kind === 'FIXED_M'
        ? DECIMAL.test(distance.valueM)
        : FRACTION.test(distance.ratio)),
  )

describe('building_ordinance_clause 시드', () => {
  it('DB에 저장하는 값(종류·제한 항목·의무·검증 상태·추출 주체)에 영문 코드가 없다', () => {
    // 저장값은 한글이다. 'AI'는 약어라 그대로 둔다. 영문 코드가 남으면 마이그레이션이 바꾸지 못한다.
    const english = BUILDING_ORDINANCE_CLAUSE_SEEDS.flatMap((seed) =>
      [
        seed.kind,
        seed.metric,
        seed.obligation,
        seed.verificationStatus,
        seed.extractedBy,
      ].filter((value) => /^[A-Z][A-Z_0-9]+$/.test(value) && value !== 'AI'),
    )
    expect(uniq(english)).toEqual([])
  })

  it('유니크 키(관할·시행일·조항·항목·종류)가 겹치지 않는다', () => {
    const keys = BUILDING_ORDINANCE_CLAUSE_SEEDS.map(
      ({jurisdiction, effectiveFrom, article, metric, kind}) =>
        [jurisdiction, effectiveFrom, article, metric, kind].join('|'),
    )
    expect(keys.length - uniq(keys).length).toBe(0)
  })

  it('관할마다 정북 이격 한도가 하나 있고 구간이 빈틈·겹침 없이 이어진다', () => {
    const jurisdictions = uniq(
      BUILDING_ORDINANCE_CLAUSE_SEEDS.map(({jurisdiction}) => jurisdiction),
    )
    for (const jurisdiction of jurisdictions) {
      const limits = BUILDING_ORDINANCE_CLAUSE_SEEDS.filter(
        (clause) =>
          clause.jurisdiction === jurisdiction &&
          clause.metric === '정북일조이격' &&
          clause.kind === '한도',
      )
      expect(limits, jurisdiction).toHaveLength(1)
    }
    for (const clause of BUILDING_ORDINANCE_CLAUSE_SEEDS.filter(
      ({metric, kind}) =>
        metric === '정북일조이격' && (kind === '한도' || kind === '조건부한도'),
    )) {
      const {tiers} = clause.effect as {tiers: SunlightTier[]}
      expect(
        isContinuous(tiers),
        `${clause.jurisdiction} ${clause.article}`,
      ).toBe(true)
      expect(
        tierValuesValid(tiers),
        `${clause.jurisdiction} ${clause.article}`,
      ).toBe(true)
    }
  })

  it('조건식이 정해진 JSON 모양을 따른다', () => {
    for (const clause of BUILDING_ORDINANCE_CLAUSE_SEEDS.filter(
      ({condition}) => condition !== null,
    )) {
      expect(
        invalidConditionPath(clause.condition as ClauseCondition),
        `${clause.jurisdiction} ${clause.article}`,
      ).toBeNull()
    }
  })

  it('조건부한도·적용제외에는 조건식이 있다', () => {
    const missing = BUILDING_ORDINANCE_CLAUSE_SEEDS.filter(
      ({kind, condition}) =>
        (kind === '조건부한도' || kind === '적용제외') && condition === null,
    )
    expect(
      missing.map(({jurisdiction, article}) => `${jurisdiction} ${article}`),
    ).toEqual([])
  })

  it('수동 입력과, 사람이 대조한 버전의 정북 구간·면제만 원문대조다', () => {
    for (const {
      jurisdiction,
      article,
      metric,
      kind,
      officialId,
      verificationStatus,
      extractedBy,
    } of BUILDING_ORDINANCE_CLAUSE_SEEDS) {
      if (extractedBy === '수동') {
        expect(verificationStatus, jurisdiction).toBe('원문대조')
      } else if (verificationStatus !== '초안') {
        expect(HUMAN_CHECKED_VERSIONS[jurisdiction], article).toBe(officialId)
        expect(metric).toBe('정북일조이격')
        expect(['한도', '적용제외']).toContain(kind)
      }
    }
  })

  it('원문과 위임 조문이 비어 있지 않다', () => {
    for (const {
      jurisdiction,
      article,
      sourceText,
      delegatedBy,
    } of BUILDING_ORDINANCE_CLAUSE_SEEDS) {
      expect(sourceText.trim(), `${jurisdiction} ${article}`).not.toBe('')
      expect(delegatedBy.length, `${jurisdiction} ${article}`).toBeGreaterThan(
        0,
      )
    }
  })

  it('모든 관할에 레코드가 있다', () => {
    expect(
      UNRESOLVED_JURISDICTIONS.map(({jurisdiction}) => jurisdiction),
    ).toEqual([])
  })

  it('김천시 정북 이격은 제36조제1항 한도 하나만 있고 원문대조다', () => {
    const clauses = BUILDING_ORDINANCE_CLAUSE_SEEDS.filter(
      ({jurisdiction, metric}) =>
        jurisdiction === '경상북도 김천시' && metric === '정북일조이격',
    )
    expect(clauses).toMatchObject([
      {
        article: '제36조제1항',
        kind: '한도',
        delegatedBy: ['건축법 제61조제1항', '건축법 시행령 제86조제1항'],
        citesRepealedProvision: true,
        verificationStatus: '원문대조',
      },
    ])
  })

  it('가평군 면제 제31조제4항은 2층·8m 이하와 각 호 중 하나를 조건으로 둔다', () => {
    const exemption = BUILDING_ORDINANCE_CLAUSE_SEEDS.find(
      ({jurisdiction, kind}) =>
        jurisdiction === '경기도 가평군' && kind === '적용제외',
    )
    expect(exemption).toMatchObject({
      article: '제31조제4항',
      delegatedBy: ['건축법 제61조제4항'],
      obligation: '필수',
      condition: {
        all: [
          {fact: 'BUILDING_FLOORS', op: 'LTE', value: '2'},
          {fact: 'BUILDING_HEIGHT_M', op: 'LTE', value: '8'},
          {any: [{manual: expect.any(String)}, {manual: expect.any(String)}]},
        ],
      },
    })
  })
})

describe('인접 대지 소유자 합의가 문장 안에 적힌 면제 항', () => {
  it('층수·높이만으로 면제하지 않고 합의를 사람 확인 조건으로 둔다', () => {
    const exemption = BUILDING_ORDINANCE_CLAUSE_SEEDS.find(
      ({jurisdiction, kind, article}) =>
        jurisdiction === '경기도 수원시' &&
        kind === '적용제외' &&
        article === '제41조제5항',
    )
    expect(exemption?.condition).toEqual({
      all: [
        {fact: 'BUILDING_FLOORS', op: 'LTE', value: '2'},
        {fact: 'BUILDING_HEIGHT_M', op: 'LTE', value: '8'},
        {manual: expect.stringContaining('합의한 경우')},
      ],
    })
  })
})

describe('높이·층수 조문', () => {
  const height = HEIGHT_ORDINANCES.flatMap(heightClauses)

  it('모두 초안이고, 한도·조건부한도에는 효과가 있으며 미구조화에는 없다', () => {
    for (const {
      jurisdiction,
      article,
      kind,
      effect,
      verificationStatus,
    } of height) {
      const at = `${jurisdiction} ${article}`
      expect(verificationStatus, at).toBe('초안')
      if (kind === '한도' || kind === '조건부한도')
        expect(effect, at).not.toBeNull()
      if (['미구조화', '위임', '절차'].includes(kind))
        expect(effect, at).toBeNull()
    }
  })

  it('수치는 10진 문자열, 비율은 분수 문자열이다', () => {
    for (const {jurisdiction, article, effect} of height) {
      const at = `${jurisdiction} ${article}`
      for (const [key, value] of Object.entries(effect ?? {})) {
        if (/^(max|min)(Floors|HeightM)$/.test(key))
          expect(value, at).toMatch(DECIMAL)
        if (key === 'maxHeightToDistanceRatio')
          expect(value, at).toMatch(FRACTION)
        if (key === 'relaxation') {
          const {maxRatio, formula} = value as {
            maxRatio: string | null
            formula: string | null
          }
          expect(maxRatio ?? formula, at).not.toBeNull()
          if (maxRatio !== null) expect(maxRatio, at).toMatch(FRACTION)
        }
      }
    }
  })

  it('읽은 층수·높이 수치가 그 조문 원문에 적혀 있다', () => {
    const missing = height.filter(({effect, sourceText, note}) =>
      Object.entries(effect ?? {}).some(
        ([key, value]) =>
          /^(max|min)(Floors|HeightM)$/.test(key) &&
          !new RegExp(`(?<!\\d)${value as string}(?!\\d)`).test(sourceText) &&
          // 원문이 '17미터에 30퍼센트를 더한 높이'처럼 계산으로 적은 곳은 비고에 식을 남긴다
          !note?.includes('더한 높이'),
      ),
    )
    expect(
      missing.map(({jurisdiction, article}) => `${jurisdiction} ${article}`),
    ).toEqual([])
  })
})

describe('obligationOf', () => {
  it("'적용하지 아니할 수 있다'는 재량, '적용하지 아니한다'는 필수", () => {
    expect(obligationOf('제1항을 적용하지 아니할 수 있다.')).toBe('재량')
    expect(obligationOf('규정을 적용하지 않을 수 있다.')).toBe('재량')
    expect(obligationOf('제1항을 적용하지 아니한다.')).toBe('필수')
  })
})

describe('decimalToFraction', () => {
  it('배수를 약분한 분수 문자열로 바꾼다', () => {
    expect(decimalToFraction('0.6')).toBe('3/5')
    expect(decimalToFraction('1.0')).toBe('1/1')
    expect(decimalToFraction('0.5')).toBe('1/2')
    expect(decimalToFraction('3')).toBe('3/1')
  })
})
