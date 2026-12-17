import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
} from '@archi/types'
import type {RuleConditionFlag} from '@/regulation-limits/utils/rules'

/** 시드 한 건. DB의 regulation_limit_rule 한 행이 된다(id·검증 상태·기록 시각 제외). */
export interface RegulationLimitRuleSeed {
  metric: RegulationLimitMetric
  zoningDistrict: string
  authorityLevel: RegulationAuthorityLevel
  /** 조례: 시군구코드(PNU 앞 5자리). 시행령: NATIONAL_JURISDICTION */
  jurisdictionCode: string
  maxPercent: string
  minPercent: string | null
  conditionFlag: RuleConditionFlag | null
  conditionNote: string | null
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  officialId: string | null
  promulgationNo: string | null
  effectiveFrom: string
}
