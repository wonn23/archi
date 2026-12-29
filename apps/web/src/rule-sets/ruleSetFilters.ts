import type {LegalChangeRuleType, RuleSetSummary} from '@archi/types'

export const RULE_TYPE_LABELS: Record<LegalChangeRuleType, string> = {
  건폐율용적률: '건폐율·용적률',
  높이제한: '일조·높이',
  건물용도: '건물 용도',
  대지안의공지: '대지 안의 공지',
  공개공지: '공개공지',
  부설주차장: '부설주차장',
}

export const ruleSetFields = [
  {key: 'type', label: '규칙 종류'},
  {key: 'jurisdiction', label: '지자체'},
  {key: 'status', label: '확인 상태'},
] as const

export type RuleSetFilters = Partial<
  Record<(typeof ruleSetFields)[number]['key'], string[]>
>

export const ruleSetLabel = (value: string): string =>
  RULE_TYPE_LABELS[value as LegalChangeRuleType] ?? value

export const filterRuleSets = (
  ruleSets: RuleSetSummary[],
  filters: RuleSetFilters,
): RuleSetSummary[] =>
  ruleSets.filter((ruleSet) =>
    ruleSetFields.every(({key}) => {
      const values = filters[key]
      return !values?.length || values.includes(ruleSet[key])
    }),
  )
