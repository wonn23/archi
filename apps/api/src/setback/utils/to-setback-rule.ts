import type {CurrentRule} from '@/rule/rule-query.service'
import {conditionValue, toRuleSource} from '@/rule/utils/rule-source'
import type {
  SetbackBoundary,
  SetbackCondition,
  SetbackMeasuredFrom,
  SetbackRuleData,
} from './rules'

interface SetbackResult {
  /** '건축선거리'나 '인접대지경계선거리' */
  metric: string
  distanceM: string | null
  maxDistanceM: string | null
  measuredFrom: SetbackMeasuredFrom
  notes: string[]
}

/** 새 법규 DB의 대지 안의 공지 규칙을 판정 함수의 입력으로 바꾼다. sourceText는 근거로 보여 줄 별표의 글이다. */
export const toSetbackRule = (
  current: CurrentRule,
  address: string | null,
  sourceText: string,
): SetbackRuleData => {
  const {rule, path} = current
  const {itemKey, conditions, quote} = rule
  const {all, otherwise} = conditions
  const result = rule.result as unknown as SetbackResult
  const {metric, distanceM, maxDistanceM, measuredFrom, notes} = result
  // 별표의 대상 칸 뒤에 줄을 바꿔 기준 칸을 이어 저장했다
  const [facilityText = '', ...criteria] = quote.split('\n')
  const list = <T>(field: string, op: string): T[] =>
    conditionValue<T[]>(all, field, op) ?? []
  return {
    ...toRuleSource(current, address),
    boundary: metric.replace(/거리$/, '') as SetbackBoundary,
    itemKey,
    uses: list('용도', 'in'),
    excludedUses: list('용도', 'notIn'),
    minFloorAreaSqm: conditionValue<string>(all, '용도바닥면적합계', '>='),
    maxFloorAreaSqm: conditionValue<string>(all, '용도바닥면적합계', '<'),
    zones: list('용도지역', 'in'),
    excludedZones: list('용도지역', 'notIn'),
    conditions: all.flatMap((condition) =>
      'field' in condition && condition.field === '그밖의조건'
        ? [condition.value as SetbackCondition]
        : [],
    ),
    isFallback: otherwise,
    distanceM,
    maxDistanceM,
    measuredFrom,
    facilityText,
    criteriaText: criteria.join('\n'),
    notes,
    sourceArticle: path,
    sourceText,
  }
}
