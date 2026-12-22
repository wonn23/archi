import {difference, groupBy, intersection, uniq, uniqBy} from 'lodash'
import {describe, expect, it} from 'vitest'
import {isKnownUse} from '@/parking-requirements/utils/building-uses'
import {OTHER_USES} from '@/parking-requirements/utils/rules'
import {PARKING_REQUIREMENT_RULE_SEEDS as SEEDS} from './parking-requirement-rules'

const label = (seed: (typeof SEEDS)[number]) =>
  `${seed.jurisdiction} ${seed.itemKey} ${seed.region}`

/** 이 호가 직접 정하는 용도 */
const ownUses = ({uses, excludedUses}: (typeof SEEDS)[number]) =>
  difference(uses, excludedUses)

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
      const source = seed.criteriaText
        .replaceAll(',', '')
        .replaceAll(/(\d+)만/g, '$10000')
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
      expect(seed.sourceArticle).toMatch(
        /^제\d+조\S*(, 별표 \d+)?(, 영 별표 1)? (비고 )?(제\d+(-\d+)?호(의\d+)?|공장|(단서|본문)\(.+\))$/,
      )
      expect(seed.sourceUrl).toMatch(/^https:\/\/www\.law\.go\.kr\//)
      expect(seed.facilityText).not.toBe('')
      expect(seed.criteriaText.length).toBeLessThan(1600)
      expect(
        SEEDS.some(
          ({jurisdiction, uses}) =>
            jurisdiction === seed.jurisdiction && uses.includes(OTHER_USES),
        ),
      ).toBe(true)
    }
  })

  it('한 구역에서 같은 용도를 두 호가 함께 정하지 않는다', () => {
    const duplicated = Object.values(
      groupBy(
        SEEDS,
        ({jurisdiction, effectiveFrom}) => `${jurisdiction} ${effectiveFrom}`,
      ),
    ).flatMap((seeds) =>
      seeds.flatMap((seed, index) =>
        seeds
          .slice(index + 1)
          .filter(
            ({region}) =>
              region === seed.region ||
              region === '전체' ||
              seed.region === '전체',
          )
          .flatMap((other) =>
            intersection(ownUses(seed), ownUses(other)).map(
              (use) => `${label(seed)} / ${other.itemKey}: ${use}`,
            ),
          ),
      ),
    )
    expect(duplicated).toEqual([])
  })

  it('조례에 구역별 기준이 있어도 모든 용도에 적용할 호가 있다', () => {
    const jurisdictions = uniq(SEEDS.map(({jurisdiction}) => jurisdiction))
    const uses = [
      '위락시설',
      '업무시설',
      '단독주택',
      '공동주택',
      '공장',
      '창고시설',
    ]
    const missing = jurisdictions.flatMap((jurisdiction) =>
      uses
        .filter(
          (use) =>
            !SEEDS.some(
              (seed) =>
                seed.jurisdiction === jurisdiction &&
                (seed.uses.includes(use) || seed.uses.includes(OTHER_USES)),
            ),
        )
        .map((use) => `${jurisdiction}: ${use}`),
    )
    expect(missing).toEqual([])
  })
})
