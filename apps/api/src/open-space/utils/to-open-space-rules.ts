import {groupBy, omit} from 'lodash'
import type {CurrentRule} from '@/rule/rule-query.service'
import {conditionValue, toRuleSource} from '@/rule/utils/rule-source'
import type {
  OpenSpaceCondition,
  OpenSpaceRuleData,
  OpenSpaceTarget,
} from './rules'

type OpenSpaceResult = Pick<
  OpenSpaceRuleData,
  | 'areaBase'
  | 'ratio'
  | 'installation'
  | 'relaxation'
  | 'landscapingIncluded'
  | 'notes'
> & {metric: string; targetNote: string | null}

/** 설치 대상이 이 조문에 없는 규칙이면 비어 있다 */
const toTargets = ({rule}: CurrentRule): OpenSpaceTarget[] => {
  const {all} = rule.conditions
  const {targetNote} = rule.result as unknown as OpenSpaceResult
  const minFloorAreaSqm = conditionValue<string>(all, '바닥면적', '>=')
  if (minFloorAreaSqm === null) return []
  const condition = conditionValue<OpenSpaceCondition>(all, '그밖의조건')
  return [
    {
      uses: conditionValue<string[]>(all, '용도', 'in') ?? [],
      excludedUses: conditionValue<string[]>(all, '용도', 'notIn') ?? [],
      minFloorAreaSqm,
      note: targetNote,
      ...(condition && {condition}),
    },
  ]
}

/** 새 법규 DB에는 설치 대상마다 한 줄씩 있다. 같은 조문의 줄을 모아 판정 함수의 규칙 하나로 만든다. */
export const toOpenSpaceRules = (
  rules: readonly CurrentRule[],
  address: string | null,
): OpenSpaceRuleData[] =>
  Object.values(
    groupBy(rules, ({ruleSetId, path}) => `${ruleSetId}|${path}`),
  ).map((group) => {
    const first = group[0]!
    const result = first.rule.result as unknown as OpenSpaceResult
    return {
      ...toRuleSource(first, address),
      ...omit(result, ['metric', 'targetNote']),
      targets: group.flatMap(toTargets),
      sourceArticle: first.path,
      sourceText: first.rule.quote,
    }
  })
