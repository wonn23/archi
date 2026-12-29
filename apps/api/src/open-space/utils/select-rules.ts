/** 기준일과 대지의 관할에 맞는 공개공지 규칙을 고른다. */
import {
  selectRulesByLevel,
  type MissingOrdinance,
} from '@/common/review/select-rules'
import {UNCOLLECTED_OPEN_SPACE_ORDINANCES} from '@/open-space/seed/ordinances/uncollected'
import {governs} from '@/rule/regulation-limits/utils/rules'
import type {OpenSpaceRuleData} from './rules'

export interface SelectedRules {
  act: OpenSpaceRuleData | null
  decree: OpenSpaceRuleData | null
  ordinance: OpenSpaceRuleData | null
  /** 관할 조례를 고르지 못한 사유. 골랐으면 null */
  missingOrdinance: string | null
}

const describeMissing = (
  missing: MissingOrdinance,
  address: string | null,
  referenceDate: string,
): string => {
  switch (missing.kind) {
    case '주소모름':
      return '대지의 법정동을 확인하지 못해 관할 건축조례를 고르지 못했습니다.'
    case '상위조례만': {
      const {name, county, metropolis} = missing
      return `${name}은 ${metropolis}와 별도로 건축조례를 둘 수 있는데 ${county}의 조례를 수집하지 못했습니다. 어느 조례를 적용하는지 확인해야 합니다.`
    }
    case '미수집':
      return (
        UNCOLLECTED_OPEN_SPACE_ORDINANCES.find(
          ({jurisdiction}) =>
            address !== null && governs(jurisdiction, address),
        )?.reason ??
        `기준일(${referenceDate})에 시행 중인 관할 건축조례의 공개공지 기준을 수집하지 못했습니다. 대상 건축물과 최소 면적은 조례로 정하므로 조례를 확인해야 합니다(건축법 시행령 제27조의2).`
      )
  }
}

export const selectRules = (
  allRules: OpenSpaceRuleData[],
  address: string | null,
  referenceDate: string,
): SelectedRules => {
  const {acts, decrees, ordinances, missing} = selectRulesByLevel(
    allRules,
    address,
    referenceDate,
  )
  return {
    act: acts[0] ?? null,
    decree: decrees[0] ?? null,
    ordinance: ordinances[0] ?? null,
    missingOrdinance:
      missing && describeMissing(missing, address, referenceDate),
  }
}
