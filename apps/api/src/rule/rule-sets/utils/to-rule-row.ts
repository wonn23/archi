/** 새 법규 DB의 규칙을 종류에 상관없이 운영 화면의 한 행으로 바꾼다. */
import type {RuleRow} from '@archi/types'
import {RuleConditionError} from '@/common/errors/rule.error'
import {useCodeName} from '@/rule/building-use/constants/use-classes'
import type {RuleSetType} from '@/rule/entities/rule-set.entity'
import type {RuleCondition} from '@/rule/entities/rule.entity'
import type {CurrentRule} from '@/rule/rule-query.service'
import {revisionReasons} from '@/rule/utils/apply-rule-state'
import {toRuleSource, toSourceArticle} from '@/rule/utils/rule-source'
import {describeCondition} from './describe-condition'
import {describeValue} from './describe-value'

type Target = Pick<RuleRow, 'uses' | 'excludedUses' | 'zones' | 'excludedZones'>

/** 대상 칸에 보이는 조건. '항목 비교방법' → 행의 이름 */
const TARGET_KEYS: Record<string, keyof Target> = {
  '용도 in': 'uses',
  '용도 notIn': 'excludedUses',
  '용도분류 in': 'uses',
  '용도분류 notIn': 'excludedUses',
  '용도지역 in': 'zones',
  '용도지역 =': 'zones',
  '용도지역 notIn': 'excludedZones',
}

const toUseName = (code: string): string => {
  const name = useCodeName(code)
  RuleConditionError.assert(name, undefined, {code})
  return name
}

/** 용도분류는 코드라 이름으로 바꾼다. 묶음 안에 든 것도 바꾼다. */
const withUseNames = (condition: RuleCondition): RuleCondition => {
  if ('all' in condition) return {all: condition.all.map(withUseNames)}
  if ('any' in condition) return {any: condition.any.map(withUseNames)}
  if ('not' in condition) return {not: withUseNames(condition.not)}
  if (condition.field !== '용도분류') return condition
  const codes = condition.value as string[]
  return {...condition, field: '용도', value: codes.map(toUseName)}
}

/** 같은 대상이 또 나오면 '그리고'로 묶인 다른 조건이므로 합치지 않고 문장으로 남긴다. */
const splitConditions = (
  conditions: readonly RuleCondition[],
): Target & {conditions: string[]} => {
  const target: Partial<Target> = {}
  const rest: string[] = []
  for (const condition of conditions.map(withUseNames)) {
    const key =
      'field' in condition
        ? TARGET_KEYS[`${condition.field} ${condition.op}`]
        : undefined
    if (key && target[key] === undefined && 'value' in condition) {
      target[key] = [condition.value].flat() as string[]
    } else {
      rest.push(describeCondition(condition))
    }
  }
  const {uses = [], excludedUses = [], zones = [], excludedZones = []} = target
  return {uses, excludedUses, zones, excludedZones, conditions: rest}
}

export const toRuleRow = (type: RuleSetType, current: CurrentRule): RuleRow => {
  const {rule, ruleSetId, path, promulgationNo} = current
  const {id, itemKey, conditions, result, quote} = rule
  const {all, otherwise} = conditions
  const {conditions: others, ...target} = splitConditions(all)
  const isNumbered = type !== '대지안의공지' && type !== '공개공지'
  return {
    ...toRuleSource(current, null),
    ...target,
    ...describeValue(type, result),
    id,
    ruleSetId,
    conditions: otherwise
      ? [...others, '다른 기준이 하나도 맞지 않는 그 밖의 건축물']
      : others,
    // 공지의 itemKey는 별표 안의 번호이거나 조 전체라 근거 링크에는 저장된 자리만 쓴다
    sourceArticle: isNumbered ? toSourceArticle(path, itemKey) : path,
    sourceText: quote,
    promulgationNo,
    revisionNote: revisionReasons([current])[0] ?? null,
  }
}
