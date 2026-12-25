import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitRuleRow,
} from '@archi/types'

export interface RuleFilters {
  jurisdictions: string[]
  districts: string[]
  metric: RegulationLimitMetric | '전체'
  authority: RegulationAuthorityLevel | '전체'
  onlyProvisos: boolean
}

export const initialRuleFilters: RuleFilters = {
  jurisdictions: [],
  districts: [],
  metric: '전체',
  authority: '전체',
  onlyProvisos: false,
}

export const filterRules = (
  rules: RegulationLimitRuleRow[],
  filters: RuleFilters,
) => {
  const {jurisdictions, districts, metric, authority, onlyProvisos} = filters
  return rules.filter(
    ({jurisdiction, zoningDistrict, metric: item, authorityLevel, provisos}) =>
      (!jurisdictions.length || jurisdictions.includes(jurisdiction)) &&
      (!districts.length || districts.includes(zoningDistrict)) &&
      (metric === '전체' || metric === item) &&
      (authority === '전체' || authority === authorityLevel) &&
      (!onlyProvisos || provisos.length > 0),
  )
}
