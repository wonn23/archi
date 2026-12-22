import {uniqBy} from 'lodash'
import {describe, expect, it} from 'vitest'
import {isKnownUse} from '@/parking-requirements/utils/building-uses'
import {OTHER_USES} from '@/parking-requirements/utils/rules'
import {PARKING_REQUIREMENT_RULE_SEEDS as SEEDS} from './parking-requirement-rules'

const label = (seed: (typeof SEEDS)[number]) =>
  `${seed.jurisdiction} ${seed.itemKey} ${seed.region}`

describe('부설주차장 규칙 시드', () => {
  it('DB 유일 인덱스(지자체·시행일·호·구역)와 겹치지 않는다', () => {
    const unique = uniqBy(
      SEEDS,
      (seed) => `${label(seed)} ${seed.effectiveFrom}`,
    )
    expect(unique).toHaveLength(SEEDS.length)
  })

  it('용도 이름은 모두 건축법 시행령 별표 1 분류에 있다', () => {
    const names = SEEDS.flatMap(({uses, excludedUses, reviewConditions}) => [
      ...uses,
      ...excludedUses,
      ...reviewConditions.flatMap(
        ({uses: conditionUses}) => conditionUses ?? [],
      ),
    ])
    expect(
      names.filter((name) => name !== OTHER_USES && !isKnownUse(name)),
    ).toEqual([])
  })

  it('면적구간의 수치는 모두 별표 원문에 있다', () => {
    const missing = SEEDS.flatMap((seed) => {
      if (seed.formula.kind !== '면적구간') return []
      const source = seed.criteriaText.replaceAll(',', '')
      return seed.formula.bands
        .flatMap(({overSqm, sqmPerSpace}) => [overSqm, sqmPerSpace])
        .filter((value) => value !== null && value !== '0')
        .filter((value) => !new RegExp(`(?<!\\d)${value}(?!\\d)`).test(source))
        .map((value) => `${label(seed)}: ${value}`)
    })
    expect(missing).toEqual([])
  })

  it('조례마다 그 밖의 건축물 기준과 조문·시행일·원문 주소가 있다', () => {
    for (const seed of SEEDS) {
      expect(seed.effectiveFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(seed.sourceArticle).toMatch(/^제\d+조.*별표 \d+ (비고 )?제\d+호$/)
      expect(seed.sourceUrl).toMatch(/^https:\/\/www\.law\.go\.kr\//)
      expect(seed.facilityText).not.toBe('')
      expect(seed.criteriaText.length).toBeLessThan(700)
      expect(
        SEEDS.some(
          ({jurisdiction, uses}) =>
            jurisdiction === seed.jurisdiction && uses.includes(OTHER_USES),
        ),
      ).toBe(true)
    }
  })
})
