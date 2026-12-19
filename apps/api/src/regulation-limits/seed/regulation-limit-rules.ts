/**
 * 건폐율·용적률 규칙 시드: 시행령(전국) + 지자체 조례.
 * AI(Claude)가 법제처 API로 받은 원문에서 추출하고 원문과 대조했다(SOURCE_CHECKED).
 * 실무자가 원문과 다시 대조해 승인하면 DB에서 verificationStatus를 APPROVED로 바꾼다.
 */
import {DECREE_RULES} from './decree'
import {ordinanceRules} from './ordinance'
import {ORDINANCES} from './ordinances'
import type {RegulationLimitRuleSeed} from './seed-types'

export const REGULATION_LIMIT_RULE_SEEDS: RegulationLimitRuleSeed[] = [
  ...DECREE_RULES,
  ...ORDINANCES.flatMap(ordinanceRules),
]
