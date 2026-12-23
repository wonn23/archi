import type {OpenSpaceRuleData} from '@/open-space/utils/rules'

/** DB의 open_space_rule 한 행(id·기록 시각 제외). 자동으로 읽은 값은 초안, 원문과 대조한 값은 원문대조로 둔다. */
export type OpenSpaceRuleSeed = OpenSpaceRuleData & {
  /** 조 번호(예: '제29조') */
  itemKey: string
  /** 법제처 일련번호(MST) */
  officialId: string
  promulgationNo: string
}

export const defineOpenSpaceRule = (rule: OpenSpaceRuleSeed) => rule
