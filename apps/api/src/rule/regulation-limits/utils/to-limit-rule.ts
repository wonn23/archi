/** 새 법규 DB의 건폐율·용적률 규칙을 산출 엔진의 입력으로 바꾼다. */
import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitProviso,
} from '@archi/types'
import {isBlocked, reviewReasons} from '@/rule/utils/apply-rule-state'
import type {CurrentRule} from '@/rule/rule-query.service'
import {
  conditionValue,
  toRuleSource,
  toSourceArticle,
} from '@/rule/utils/rule-source'
import {
  trimDecimal,
  type RegulationLimitRuleData,
  type RuleConditionFlag,
} from './rules'

interface LimitResult {
  metric: RegulationLimitMetric
  maxPercent: string
  minPercent: string | null
  provisos: RegulationLimitProviso[]
}

/** address가 null이면 규칙 목록처럼 대지 없이 조례 이름에서 지자체를 읽는다. */
export const toLimitRule = (
  current: CurrentRule,
  address: string | null,
): RegulationLimitRuleData => {
  const {rule, path, revision} = current
  const {id, itemKey, conditions, quote} = rule
  const {authorityLevel, ...source} = toRuleSource(current, address)
  const result = rule.result as unknown as LimitResult
  const {metric, maxPercent, minPercent, provisos} = result
  const special = conditionValue<{
    flag: RuleConditionFlag
    note: string | null
  }>(conditions.all, '조건구분')
  return {
    ...source,
    id,
    ...(current.reviewStatus && {
      reviewReason: reviewReasons([current])[0],
      blocked: isBlocked(current),
    }),
    metric,
    zoningDistrict: conditionValue<string>(conditions.all, '용도지역') ?? '',
    // 건폐율·용적률의 전국 규칙은 모두 시행령이다
    authorityLevel: authorityLevel as RegulationAuthorityLevel,
    maxPercent: trimDecimal(maxPercent),
    minPercent: minPercent === null ? null : trimDecimal(minPercent),
    conditionFlag: special?.flag ?? null,
    conditionNote: special?.note ?? null,
    provisos,
    sourceArticle: toSourceArticle(path, itemKey),
    sourceText: quote,
    revision,
  }
}
