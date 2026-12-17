/** 법정 한도 규칙과 기준일·지자체에 맞는 규칙 고르기. */
import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationRuleVerificationStatus,
} from '@archi/types'

/** 규칙의 단서 조건. 대지가 이 조건에 해당하거나 해당 여부를 모르면 본문 수치를 확정하지 않는다. */
export type RuleConditionFlag = 'GROWTH_MANAGEMENT_PLAN_AREA'

/** 시행령 규칙의 jurisdictionCode. 전국에 적용된다. DB 유일 인덱스에 NULL을 쓰지 않으려고 값으로 둔다. */
export const NATIONAL_JURISDICTION = '00000'

/** 산출에 쓰는 검증 상태. 초안·폐기 규칙은 쓰지 않는다. */
export const USABLE_STATUSES: RegulationRuleVerificationStatus[] = [
  'SOURCE_CHECKED',
  'APPROVED',
]

/** 엔진이 받는 규칙. 수치는 10진 문자열이다(부동소수점 금지). */
export interface RegulationLimitRuleData {
  id: string
  metric: RegulationLimitMetric
  zoningDistrict: string
  authorityLevel: RegulationAuthorityLevel
  jurisdictionCode: string
  maxPercent: string
  minPercent: string | null
  conditionFlag: RuleConditionFlag | null
  conditionNote: string | null
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  effectiveFrom: string // YYYY-MM-DD
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
}

export interface RuleQuery {
  metric: RegulationLimitMetric
  zoningDistrict: string
  jurisdictionCode: string
  referenceDate: string
}

const isEffectiveOn = (rule: RegulationLimitRuleData, date: string): boolean =>
  rule.effectiveFrom <= date &&
  (rule.effectiveTo === null || date <= rule.effectiveTo)

/** 기준일에 시행 중인 사용 가능한 시행령 규칙과, 그 시군구 조례 규칙. */
export const applicableRules = (
  rules: RegulationLimitRuleData[],
  query: RuleQuery,
): RegulationLimitRuleData[] =>
  rules.filter(
    (rule) =>
      rule.metric === query.metric &&
      rule.zoningDistrict === query.zoningDistrict &&
      USABLE_STATUSES.includes(rule.verificationStatus) &&
      isEffectiveOn(rule, query.referenceDate) &&
      (rule.authorityLevel === 'DECREE'
        ? rule.jurisdictionCode === NATIONAL_JURISDICTION
        : rule.jurisdictionCode === query.jurisdictionCode),
  )

/** DECIMAL(7,3)을 문자열로 읽으면 "60.000"이 된다. 뒤의 0을 지운다. */
export const trimDecimal = (value: string): string =>
  value.includes('.') ? value.replace(/\.?0+$/, '') : value
