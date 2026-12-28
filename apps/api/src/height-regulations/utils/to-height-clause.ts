import type {ClauseEffect, ClauseKind, ClauseScope} from './clause'
import type {CurrentRule} from '@/rule/rule-query.service'
import {
  conditionValue,
  toRuleSource,
  toSourceArticle,
} from '@/rule/utils/rule-source'
import type {HeightClause} from './collected-clauses'

interface HeightResult {
  metric: string
  kind: ClauseKind
  effect: ClauseEffect | null
  note: string | null
}

/** 새 법규 DB의 높이제한 규칙을 대지에 맞는 조문을 고르는 함수의 입력으로 바꾼다. */
export const toHeightClause = (
  current: CurrentRule,
  address: string,
): HeightClause => {
  const {rule, path, promulgationNo} = current
  const {id, itemKey, conditions, quote} = rule
  const {all} = conditions
  const {sourceTitle, ...source} = toRuleSource(current, address)
  const {metric, kind, effect, note} = rule.result as unknown as HeightResult
  const zones = conditionValue<ClauseScope['zones']>(all, '용도지역', 'in')
  const siteTypes = conditionValue<ClauseScope['siteTypes']>(
    all,
    '대지구분',
    'in',
  )
  const uses = conditionValue<ClauseScope['buildingUses']>(all, '용도', 'in')
  return {
    ...source,
    id,
    ordinanceTitle: sourceTitle,
    promulgationNo,
    article: toSourceArticle(path, itemKey),
    metric,
    kind,
    effect,
    note,
    sourceText: quote,
    scope: {
      ...(zones && {zones}),
      ...(siteTypes && {siteTypes}),
      ...(uses && {buildingUses: uses}),
    },
  }
}
