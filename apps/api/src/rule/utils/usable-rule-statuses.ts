import type {RuleSetStatus} from '@/rule/entities/rule-set.entity'

/**
 * 계산에 쓸 규칙 묶음의 상태. 초안을 쓸지는 이 함수에서만 정한다.
 * RULE_DRAFTS_ENABLED를 적지 않으면 개발에서는 초안도 쓰고 운영에서는 확인한 규칙만 쓴다.
 */
export const usableRuleStatuses = (env = process.env): RuleSetStatus[] => {
  const {RULE_DRAFTS_ENABLED: setting, NODE_ENV} = env
  const isDraftUsable =
    setting === undefined || setting === ''
      ? NODE_ENV !== 'production'
      : setting === 'true'
  return isDraftUsable ? ['확인', '초안'] : ['확인']
}
