/** 새 법규 DB의 높이제한 규칙을 일조·높이 조례 목록(GET /api/building-ordinance-clauses)의 한 행으로 바꾼다. */
import type {BuildingOrdinanceClauseRow} from '@archi/types'
import {isEmpty} from 'lodash'
import {RuleConditionError} from '@/common/errors/rule.error'
import type {RuleCondition} from '@/rule/entities/rule.entity'
import type {CurrentRule} from '@/rule/rule-query.service'
import {revisionReasons} from '@/rule/utils/apply-rule-state'
import {toRuleSource, toSourceArticle} from '@/rule/utils/rule-source'
import type {ClauseCondition, ClauseFact, ClauseScope} from './clause'

type ClauseRowResult = Pick<
  BuildingOrdinanceClauseRow,
  | 'metric'
  | 'kind'
  | 'effect'
  | 'note'
  | 'obligation'
  | 'delegatedBy'
  | 'citesRepealedProvision'
>
type FactCondition = Extract<ClauseCondition, {fact: ClauseFact}>

const FACTS: Record<string, ClauseFact> = {
  층수: 'BUILDING_FLOORS',
  높이m: 'BUILDING_HEIGHT_M',
  용도: 'BUILDING_USE',
  용도지역: 'ZONE',
  '1층바닥높이m': 'FIRST_FLOOR_LEVEL_M',
  지붕물매: 'ROOF_PITCH',
  도로너비m: 'ROAD_WIDTH_M',
  대지구분: 'SITE_TYPE',
}

const OPS: Record<string, FactCondition['op']> = {
  '<': 'LT',
  '<=': 'LTE',
  '>': 'GT',
  '>=': 'GTE',
  '=': 'EQ',
  in: 'IN',
}

/** 적용 대상으로 보이는 조건. '항목 비교방법' → scope의 이름 */
const SCOPE_KEYS: Record<string, keyof ClauseScope> = {
  '용도지역 in': 'zones',
  '대지구분 in': 'siteTypes',
  '용도 in': 'buildingUses',
  '용도 notIn': 'excludedBuildingUses',
}

const toClauseCondition = (condition: RuleCondition): ClauseCondition => {
  if ('all' in condition) return {all: condition.all.map(toClauseCondition)}
  if ('any' in condition) return {any: condition.any.map(toClauseCondition)}
  if ('not' in condition) return {not: toClauseCondition(condition.not)}
  const {field, op, value} = condition
  if (op === 'manual') return {manual: String(value)}
  if (op === 'notIn') return {not: toClauseCondition({field, op: 'in', value})}
  const [fact, clauseOp] = [FACTS[field], OPS[op]]
  RuleConditionError.assert(fact && clauseOp, undefined, {field, op})
  return {fact, op: clauseOp, value: value as string | string[]}
}

/** 용도지역·대지구분·용도는 적용 대상으로, 나머지는 조건식으로 나눈다. 같은 대상이 또 나오면 조건식에 남긴다. */
const splitConditions = (
  conditions: readonly RuleCondition[],
): Pick<BuildingOrdinanceClauseRow, 'scope' | 'condition'> => {
  const scope: ClauseScope = {}
  const rest: ClauseCondition[] = []
  for (const condition of conditions) {
    const key =
      'field' in condition
        ? SCOPE_KEYS[`${condition.field} ${condition.op}`]
        : undefined
    const isNewScope = key !== undefined && scope[key] === undefined
    if (isNewScope && 'value' in condition) {
      scope[key] = condition.value as string[]
    } else {
      rest.push(toClauseCondition(condition))
    }
  }
  const [first = null] = rest
  return {
    scope: isEmpty(scope) ? null : scope,
    condition: rest.length > 1 ? {all: rest} : first,
  }
}

export const toClauseRow = (
  current: CurrentRule,
): BuildingOrdinanceClauseRow => {
  const {rule, path, promulgationNo} = current
  const {id, itemKey, conditions, quote} = rule
  const {
    metric,
    kind,
    effect,
    note,
    obligation,
    delegatedBy,
    citesRepealedProvision,
  } = rule.result as unknown as ClauseRowResult
  const {
    jurisdiction,
    sourceTitle,
    sourceUrl,
    effectiveFrom,
    effectiveTo,
    verificationStatus,
  } = toRuleSource(current, null)
  // 시행 중인 조문이 규칙을 만들 때의 글과 다르면 발췌문이 옛 글이라고 비고에 알린다
  const notes = [note, ...revisionReasons([current])].filter(Boolean)
  return {
    id,
    jurisdiction,
    ordinanceTitle: sourceTitle,
    promulgationNo,
    effectiveFrom,
    effectiveTo,
    article: toSourceArticle(path, itemKey),
    kind,
    metric,
    delegatedBy,
    citesRepealedProvision,
    ...splitConditions(conditions.all),
    effect,
    obligation,
    sourceText: quote,
    sourceUrl,
    verificationStatus,
    note: notes.join('\n') || null,
  }
}
