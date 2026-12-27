import {pick} from 'lodash'
import {RULE_FIELDS} from './flat-rule'

/** 테스트용. 한 객체로 적은 규칙을 조회 결과 모양(값 테이블의 행과 rule)으로 나눈다 */
export const toRuleDetail = <T extends object>(
  flat: T & {id?: string | number; provisionId?: string | null},
) => {
  const {id, provisionId} = flat
  return {
    ...flat,
    ruleId: String(id),
    rule: {
      ...pick(flat, RULE_FIELDS),
      provisions: provisionId ? [{role: '직접', provisionId}] : [],
    },
  }
}
