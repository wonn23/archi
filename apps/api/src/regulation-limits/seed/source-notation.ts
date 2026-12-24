/**
 * 이미 저장된 규칙의 근거 표기(조문 위치, 원문 발췌)와 단서 안내(provisos)를 시드에 맞춘다.
 * 수치·단서 조건은 맞추지 않는다. 그 값이 시드와 다르면 표기도 고치지 않고 다르다고 알린다.
 */
import {trimDecimal} from '@/regulation-limits/utils/rules'
import type {
  RegulationLimitProviso,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {isEqual} from 'lodash'
import type {RegulationLimitRuleSeed} from './seed-types'

type StoredRule = RegulationLimitRuleSeed & {
  id: string
  verificationStatus: RegulationRuleVerificationStatus
}

export interface SourceNotationChange {
  id: string
  sourceArticle: string
  sourceText: string
  provisos: RegulationLimitProviso[]
}

const keyOf = (rule: RegulationLimitRuleSeed): string => {
  const {metric, zoningDistrict, authorityLevel, jurisdiction, effectiveFrom} =
    rule
  return [
    metric,
    zoningDistrict,
    authorityLevel,
    jurisdiction,
    effectiveFrom,
  ].join('|')
}

const valueOf = (rule: RegulationLimitRuleSeed): string => {
  const {maxPercent, minPercent, conditionFlag, conditionNote} = rule
  return JSON.stringify([
    trimDecimal(maxPercent),
    minPercent === null ? null : trimDecimal(minPercent),
    conditionFlag,
    conditionNote,
  ])
}

export const findSourceNotationChanges = (
  seeds: readonly RegulationLimitRuleSeed[],
  stored: readonly StoredRule[],
): {changes: SourceNotationChange[]; mismatched: StoredRule[]} => {
  const seedByKey = new Map(seeds.map((seed) => [keyOf(seed), seed]))
  const changes: SourceNotationChange[] = []
  const mismatched: StoredRule[] = []
  for (const rule of stored) {
    const seed = seedByKey.get(keyOf(rule))
    // 사람이 승인하거나 폐기한 규칙은 시드가 바꾸지 않는다
    if (!seed || rule.verificationStatus !== '원문대조') continue
    if (valueOf(seed) !== valueOf(rule)) {
      mismatched.push(rule)
      continue
    }
    const {sourceArticle, sourceText, provisos} = seed
    if (
      sourceArticle !== rule.sourceArticle ||
      sourceText !== rule.sourceText ||
      !isEqual(provisos, rule.provisos)
    ) {
      changes.push({id: rule.id, sourceArticle, sourceText, provisos})
    }
  }
  return {changes, mismatched}
}
