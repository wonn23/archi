import Decimal from 'decimal.js'
import {groupBy, sortBy, uniq} from 'lodash'
import {describe, expect, it} from 'vitest'
import {classifyUse, isKnownUse} from '@/common/utils/building-uses'
import {
  coversUse,
  isSpecialBuilding,
  isWithinFloorArea,
} from '@/setback/utils/decide-distance'
import DECREE from './decree'
import type {SetbackRuleSeed} from './definition'
import {SETBACK_RULE_SEEDS} from './setback-rules'

const ORDINANCES = SETBACK_RULE_SEEDS.filter(
  ({authorityLevel}) => authorityLevel === '조례',
)

const nameOf = ({jurisdiction, itemKey}: SetbackRuleSeed) =>
  `${jurisdiction} ${itemKey}`

/** 이 행에 맞는 시행령 별표 2의 범위. 이름이 적힌 용도가 없으면 '그 밖에 건축조례로 정하는 건축물'의 범위를 쓴다. */
const decreeRanges = (rule: SetbackRuleSeed): SetbackRuleSeed[] => {
  const area = rule.minFloorAreaSqm ?? '0'
  const candidates = DECREE.filter(({boundary}) => boundary === rule.boundary)
  const specific = candidates.filter(
    (decree) =>
      !isSpecialBuilding(decree) &&
      decree.uses.length > 0 &&
      isWithinFloorArea(decree, area) &&
      (decree.zones.length === 0 ||
        rule.zones.some((zone) => decree.zones.includes(zone))) &&
      rule.uses.some((use) =>
        coversUse(decree, classifyUse(use, area === '0' ? '1000' : area) ?? []),
      ),
  )
  return specific.length > 0
    ? specific
    : candidates.filter(({conditions}) =>
        conditions.some(({label}) => label.startsWith('그 밖에')),
      )
}

const UNITS: Record<string, number> = {만: 10000, 천: 1000, 백: 100}

/** 원문에 적힌 면적(㎡). '1,000제곱미터', '1천㎡', '2만 제곱미터'를 모두 읽는다. */
const areasIn = (text: string): number[] =>
  [
    ...text
      .replace(/[\s,]/g, '')
      .matchAll(/(\d+)([만천백])?(?=제곱|㎡|m²|m2|미만제곱|~)/g),
  ].map(([, digits, unit]) => Number(digits) * (UNITS[unit ?? ''] ?? 1))

const BORROWED_AREA =
  /다중이용건[축출]물|다중이이용하는건축물|제2조제?의?17|제5조의5|해당하지않는숙박/

/** 원문의 숫자가 빠졌거나 잘못 적혀 사용자 확인을 받아 다르게 넣은 값. 화면에도 까닭을 안내한다. */
const USER_CONFIRMED = [
  '경상남도 거제시 제2호가목 1m',
  '강원특별자치도 속초시 제1호나목-1 500㎡',
  '강원특별자치도 속초시 제1호나목-2 500㎡',
]

const isUserConfirmed = (rule: SetbackRuleSeed, value: string): boolean =>
  USER_CONFIRMED.includes(`${nameOf(rule)} ${value}`) &&
  rule.notes.some((note) => note.includes('사용자 확인'))

const OUTSIDE_DECREE = [
  '강원특별자치도 고성군 제1호바목-1 1m',
  '강원특별자치도 고성군 제1호바목-2 1m',
  '강원특별자치도 양구군 제1호바목-1 1m',
  '강원특별자치도 양구군 제1호바목-2 1m',
  '강원특별자치도 철원군 제1호바목-1 1m',
  '강원특별자치도 철원군 제1호바목-2 1m',
  '경상남도 거제시 제1호바목-1 2m',
  '경상남도 거제시 제1호바목-2 2m',
  '경상남도 거제시 제1호사목-1 1m',
  '경상남도 거제시 제1호사목-2 1m',
  '경상북도 울릉군 제1호사목 0.5m',
  '전북특별자치도 완주군 제1호나목-1 1m',
]

describe('대지 안의 공지 시드', () => {
  it('지자체·시행일·별표 위치가 겹치지 않는다', () => {
    const keys = SETBACK_RULE_SEEDS.map(
      ({jurisdiction, effectiveFrom, itemKey}) =>
        [jurisdiction, effectiveFrom, itemKey].join(),
    )
    expect(uniq(keys)).toHaveLength(keys.length)
  })

  it('법률은 거리를 비우고, 시행령만 범위의 상한을 둔다', () => {
    for (const rule of SETBACK_RULE_SEEDS) {
      const {authorityLevel, distanceM, maxDistanceM} = rule
      if (authorityLevel === '법률') expect(distanceM).toBeNull()
      expect(maxDistanceM === null).toBe(authorityLevel === '조례')
    }
  })

  it.each(SETBACK_RULE_SEEDS)(
    '$jurisdiction $itemKey의 용도는 분류에 있고 대상·기준·거리는 원문에 있다',
    (rule) => {
      const {uses, excludedUses, facilityText, criteriaText, sourceText} = rule
      expect(
        [...uses, ...excludedUses].filter((use) => !isKnownUse(use)),
      ).toEqual([])
      const text = `${facilityText}\n${criteriaText}`
      for (const line of text.split('\n')) {
        expect(sourceText).toContain(line)
      }
      for (const meters of [rule.distanceM, rule.maxDistanceM]) {
        if (meters === null || isUserConfirmed(rule, `${meters}m`)) continue
        // '1.0미터', '1. 5미터', 단위 없이 적은 '1.5', 오타인 '2터 이상'도 있다.
        expect(text).toMatch(
          new RegExp(
            `(?<![\\d.])${meters.replace('.', '\\. ?')}(\\.0)?\\s*(미터|m|M|터|$)`,
            'm',
          ),
        )
      }
      for (const area of [rule.minFloorAreaSqm, rule.maxFloorAreaSqm]) {
        if (area === null || isUserConfirmed(rule, `${area}㎡`)) continue
        // 면적이 없으면 다중이용 건축물처럼 다른 조문이나 다른 목의 면적을 빌려 쓴 것이다.
        if (!areasIn(text).includes(Math.trunc(Number(area)))) {
          expect(text.replace(/\s/g, '')).toMatch(BORROWED_AREA)
        }
      }
    },
  )

  it('조례 거리가 시행령 별표 2의 범위를 벗어난 행을 목록으로 드러낸다', () => {
    const outside = ORDINANCES.filter((rule) => {
      const {distanceM, measuredFrom} = rule
      if (distanceM === null || measuredFrom !== '건축물각부분') return false
      // 시장정비사업 상가건물처럼 다른 법이 거리의 범위를 따로 정한 건축물
      if (isSpecialBuilding(rule)) return false
      return !decreeRanges(rule).some(
        ({distanceM: min, maxDistanceM: max}) =>
          new Decimal(distanceM).gte(min!) && new Decimal(distanceM).lte(max!),
      )
    }).map((rule) => `${nameOf(rule)} ${rule.distanceM}m`)
    // 원문이 범위를 벗어나게 적은 것이다. 옮겨 적다 틀린 것이 아닌지 하나씩 확인했다.
    expect(outside).toEqual(OUTSIDE_DECREE)
  })

  it('한 지자체에 시행 기간이 겹치는 버전이 없다', () => {
    const groups = Object.values(
      groupBy(SETBACK_RULE_SEEDS, ({jurisdiction, authorityLevel}) =>
        [jurisdiction, authorityLevel].join(),
      ),
    )
    for (const rules of groups) {
      const versions = sortBy(
        Object.values(groupBy(rules, 'effectiveFrom')).map(([rule]) => rule!),
        'effectiveFrom',
      )
      versions.slice(1).forEach(({effectiveFrom}, index) => {
        const {effectiveTo} = versions[index]!
        expect(effectiveTo !== null && effectiveTo < effectiveFrom).toBe(true)
      })
    }
  })
})
