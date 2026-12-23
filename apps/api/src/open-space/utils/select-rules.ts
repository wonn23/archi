/** 기준일과 대지의 관할에 맞는 공개공지 규칙을 고른다. */
import {
  governs,
  NATIONAL_JURISDICTION,
  USABLE_STATUSES,
} from '@/regulation-limits/utils/rules'
import {UNCOLLECTED_OPEN_SPACE_ORDINANCES} from '@/open-space/seed/ordinances/uncollected'
import type {OpenSpaceRuleData} from './rules'

export interface SelectedRules {
  act: OpenSpaceRuleData | null
  decree: OpenSpaceRuleData | null
  ordinance: OpenSpaceRuleData | null
  /** 관할 조례를 고르지 못한 사유. 골랐으면 null */
  missingOrdinance: string | null
}

const isUsable = (rule: OpenSpaceRuleData, date: string): boolean =>
  USABLE_STATUSES.includes(rule.verificationStatus) &&
  rule.effectiveFrom <= date &&
  (rule.effectiveTo === null || date <= rule.effectiveTo)

/**
 * 광역시 안의 군과 통합특별시 안의 시·군은 건축조례를 따로 두므로, 그 조례를 모으지 못했으면(기준일에 시행 중인 조례가 없을 때 포함)
 * 상위 지자체의 조례로 정하지 않는다.
 */
const COUNTY_IN_METROPOLIS =
  /^(\S+광역시(?= \S+군(?: |$))|\S+통합특별시) (\S+[시군])(?= |$)/

export const selectRules = (
  allRules: OpenSpaceRuleData[],
  address: string | null,
  referenceDate: string,
): SelectedRules => {
  const usable = allRules.filter((rule) => isUsable(rule, referenceDate))
  const national = (level: OpenSpaceRuleData['authorityLevel']) =>
    usable.find(
      ({authorityLevel, jurisdiction}) =>
        authorityLevel === level && jurisdiction === NATIONAL_JURISDICTION,
    ) ?? null
  const [act, decree] = [national('법률'), national('시행령')]
  if (address === null) {
    return {
      act,
      decree,
      ordinance: null,
      missingOrdinance:
        '대지의 법정동을 확인하지 못해 관할 건축조례를 고르지 못했습니다.',
    }
  }
  const [narrowest] = usable
    .filter(
      ({authorityLevel, jurisdiction}) =>
        authorityLevel === '조례' && governs(jurisdiction, address),
    )
    .sort((a, b) => b.jurisdiction.length - a.jurisdiction.length)
  const [county, metropolis, name] = COUNTY_IN_METROPOLIS.exec(address) ?? []
  if (narrowest && county && narrowest.jurisdiction === metropolis) {
    return {
      act,
      decree,
      ordinance: null,
      missingOrdinance: `${name}은 ${metropolis}와 별도로 건축조례를 둘 수 있는데 ${county}의 조례를 수집하지 못했습니다. 어느 조례를 적용하는지 확인해야 합니다.`,
    }
  }
  return {
    act,
    decree,
    ordinance: narrowest ?? null,
    missingOrdinance: narrowest
      ? null
      : (UNCOLLECTED_OPEN_SPACE_ORDINANCES.find(({jurisdiction}) =>
          governs(jurisdiction, address),
        )?.reason ??
        `기준일(${referenceDate})에 시행 중인 관할 건축조례의 공개공지 기준을 수집하지 못했습니다. 대상 건축물과 최소 면적은 조례로 정하므로 조례를 확인해야 합니다(건축법 시행령 제27조의2).`),
  }
}
