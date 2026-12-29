import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitProviso,
} from '@archi/types'
import type {RuleConditionFlag} from '@/rule/regulation-limits/utils/rules'

/** 시드 한 건. DB의 regulation_limit_rule 한 행이 된다(id·검증 상태·기록 시각 제외). */
export interface RegulationLimitRuleSeed {
  metric: RegulationLimitMetric
  zoningDistrict: string
  authorityLevel: RegulationAuthorityLevel
  /** 조례: 지자체명(예: '경상북도 김천시'). 시행령: NATIONAL_JURISDICTION */
  jurisdiction: string
  maxPercent: string
  minPercent: string | null
  conditionFlag: RuleConditionFlag | null
  conditionNote: string | null
  /** 안내로만 보여 주는 단서. 계산에는 쓰지 않는다 */
  provisos: RegulationLimitProviso[]
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  serialNo: string | null
  promulgationNo: string | null
  effectiveFrom: string
  /** 뒤에 시행될 개정본이 있을 때만 적는다. 없으면 생략한다. */
  effectiveTo?: string | null
}
