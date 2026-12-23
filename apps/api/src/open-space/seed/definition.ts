import type {OpenSpaceRuleData} from '@/open-space/utils/rules'

/** DB의 open_space_rule 한 행(id·검증 상태·기록 시각 제외) */
export type OpenSpaceRuleSeed = Omit<
  OpenSpaceRuleData,
  'verificationStatus'
> & {
  /** 조 번호(예: '제29조') */
  itemKey: string
  /** 법제처 일련번호(MST) */
  officialId: string
  promulgationNo: string
}

export const defineOpenSpaceRule = (rule: OpenSpaceRuleSeed) => rule
