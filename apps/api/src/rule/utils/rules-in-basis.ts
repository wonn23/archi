import type {ReviewItem} from '@archi/types'
import {groupBy, uniq} from 'lodash'
import type {CurrentRule} from '@/rule/rule-query.service'

/** 결과의 근거로 보여 주는 법령·조례의 규칙 */
export const rulesInBasis = (
  {legalBasis}: ReviewItem,
  rules: readonly CurrentRule[],
): CurrentRule[] => {
  const titles = new Set(legalBasis.map(({sourceTitle}) => sourceTitle))
  return rules.filter(({sourceTitle}) => titles.has(sourceTitle))
}

const placeKey = ({ruleSetId, path}: CurrentRule) => `${ruleSetId}|${path}`

/** 별표가 파일로만 있으면 저장된 글이 비어 있어, 같은 자리의 규칙이 옮긴 글을 이어 근거의 원문으로 쓴다. */
export const joinQuotes = (
  rules: readonly CurrentRule[],
): ((rule: CurrentRule) => string) => {
  const texts = new Map(
    Object.entries(groupBy(rules, placeKey)).map(([key, items]) => [
      key,
      uniq(items.map(({rule}) => rule.quote)).join('\n'),
    ]),
  )
  return (rule) => texts.get(placeKey(rule)) ?? rule.rule.quote
}
