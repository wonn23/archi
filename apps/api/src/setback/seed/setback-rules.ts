/** 대지 안의 공지 규칙 시드: 건축법·시행령(전국) + 지자체 건축조례. AI(Claude)가 법제처 원문에서 추출하고 원문과 대조했다. */
import ACT from './act'
import DECREE from './decree'
import type {SetbackRuleSeed} from './definition'
import {SETBACK_ORDINANCES} from './ordinances'

export const SETBACK_RULE_SEEDS: SetbackRuleSeed[] = [
  ...ACT,
  ...DECREE,
  ...SETBACK_ORDINANCES,
]
