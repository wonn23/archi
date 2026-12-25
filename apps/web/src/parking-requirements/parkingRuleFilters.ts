import type {ParkingRequirementRuleRow} from '@archi/types'

export interface ParkingRuleFilters {
  jurisdiction?: string[]
  region?: string[]
  uses?: string[]
  verificationStatus?: string[]
  onlyExclusions?: boolean
}

export const filterParkingRules = (
  rules: ParkingRequirementRuleRow[],
  filters: ParkingRuleFilters,
) => {
  const {jurisdiction, region, uses, verificationStatus, onlyExclusions} =
    filters
  return rules.filter(
    ({
      jurisdiction: place,
      region: area,
      uses: listed,
      excludedUses,
      verificationStatus: status,
    }) =>
      (!jurisdiction?.length || jurisdiction.includes(place)) &&
      (!region?.length || region.includes(area)) &&
      (!uses?.length || uses.some((use) => listed.includes(use))) &&
      (!verificationStatus?.length || verificationStatus.includes(status)) &&
      (!onlyExclusions || excludedUses.length > 0),
  )
}
