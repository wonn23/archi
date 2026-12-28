/** 기준일과 대지의 관할에 맞는 검토 규칙을 고른다. 검토 항목마다 다른 안내 문장은 부르는 쪽에서 만든다. */
import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'
import {governs, NATIONAL_JURISDICTION} from '@/rule/regulation-limits/utils/rules'

export interface JurisdictionRule {
  authorityLevel: ReviewAuthorityLevel
  /** 조례를 정한 지자체(예: '경상북도 김천시'). 법률·시행령은 '전국' */
  jurisdiction: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
}

/** 관할 조례를 고르지 못한 까닭 */
export type MissingOrdinance =
  | {kind: '주소모름'}
  /** 시·군이 조례를 따로 둘 수 있는데 상위 지자체의 조례만 있다 */
  | {kind: '상위조례만'; name: string; county: string; metropolis: string}
  | {kind: '미수집'}

export interface RulesByLevel<T> {
  acts: T[]
  decrees: T[]
  /** 대지를 관할하는 가장 좁은 지자체의 규칙 */
  ordinances: T[]
  /** 관할 조례를 골랐으면 null */
  missing: MissingOrdinance | null
}

// 초안을 쓸지는 규칙을 읽을 때(usableRuleStatuses) 정한다
const isUsable = (rule: JurisdictionRule, date: string): boolean =>
  rule.verificationStatus !== '폐기' &&
  rule.effectiveFrom <= date &&
  (rule.effectiveTo === null || date <= rule.effectiveTo)

/**
 * 광역시 안의 군과 통합특별시 안의 시·군은 건축조례를 따로 두므로, 그 조례를 모으지 못했으면(기준일에 시행 중인 조례가 없을 때 포함)
 * 상위 지자체의 조례로 정하지 않는다.
 */
const COUNTY_IN_METROPOLIS =
  /^(\S+광역시(?= \S+군(?: |$))|\S+통합특별시) (\S+[시군])(?= |$)/

export const selectRulesByLevel = <T extends JurisdictionRule>(
  allRules: T[],
  address: string | null,
  referenceDate: string,
): RulesByLevel<T> => {
  const usable = allRules.filter((rule) => isUsable(rule, referenceDate))
  const national = (level: ReviewAuthorityLevel) =>
    usable.filter(
      ({authorityLevel, jurisdiction}) =>
        authorityLevel === level && jurisdiction === NATIONAL_JURISDICTION,
    )
  const without = (missing: MissingOrdinance): RulesByLevel<T> => ({
    acts: national('법률'),
    decrees: national('시행령'),
    ordinances: [],
    missing,
  })
  if (address === null) return without({kind: '주소모름'})
  const governing = usable.filter(
    ({authorityLevel, jurisdiction}) =>
      authorityLevel === '조례' && governs(jurisdiction, address),
  )
  if (governing.length === 0) return without({kind: '미수집'})
  const narrowest = Math.max(
    ...governing.map(({jurisdiction}) => jurisdiction.length),
  )
  const ordinances = governing.filter(
    ({jurisdiction}) => jurisdiction.length === narrowest,
  )
  const [county, metropolis, name] = COUNTY_IN_METROPOLIS.exec(address) ?? []
  if (county && metropolis && name) {
    if (ordinances[0]!.jurisdiction === metropolis) {
      return without({kind: '상위조례만', name, county, metropolis})
    }
  }
  return {...without({kind: '미수집'}), ordinances, missing: null}
}
