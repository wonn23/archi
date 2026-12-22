/** 부설주차장 설치기준 규칙 시드: 시행령 별표 1(전국) + 지자체 주차장 조례. AI(Claude)가 법제처 원문에서 추출하고 원문과 대조했다. */
import DECREE from './decree'
import {toRuleSeeds, type ParkingRequirementRuleSeed} from './definition'
import {PARKING_ORDINANCES} from './ordinances'

export const PARKING_REQUIREMENT_RULE_SEEDS: ParkingRequirementRuleSeed[] = [
  DECREE,
  ...PARKING_ORDINANCES,
].flatMap(toRuleSeeds)
