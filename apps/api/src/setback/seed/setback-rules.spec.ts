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
      for (const line of `${facilityText}\n${criteriaText}`.split('\n')) {
        expect(sourceText).toContain(line)
      }
      for (const meters of [rule.distanceM, rule.maxDistanceM]) {
        if (meters === null) continue
        // 도시형생활주택처럼 단서의 거리는 '1.0미터'로 적히기도 한다.
        expect(criteriaText).toMatch(
          new RegExp(
            `(?<![\\d.])${meters.replace('.', '\\.')}(\\.0)?\\s?(미터|m)`,
          ),
        )
      }
      for (const area of [rule.minFloorAreaSqm, rule.maxFloorAreaSqm]) {
        if (area === null) continue
        const commas = Number(area).toLocaleString('en-US')
        expect(facilityText.replace(/\s/g, '')).toMatch(
          new RegExp(`(?<![\\d,])(${commas}|${area})(제곱미터|㎡)`),
        )
      }
    },
  )

  it('조례 거리가 시행령 별표 2의 범위를 벗어난 행을 목록으로 드러낸다', () => {
    const outside = ORDINANCES.filter((rule) => {
      const {distanceM, measuredFrom} = rule
      if (distanceM === null || measuredFrom !== '건축물각부분') return false
      return !decreeRanges(rule).some(
        ({distanceM: min, maxDistanceM: max}) =>
          new Decimal(distanceM).gte(min!) && new Decimal(distanceM).lte(max!),
      )
    }).map((rule) => `${nameOf(rule)} ${rule.distanceM}m`)
    expect(outside).toEqual([])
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
