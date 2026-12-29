import type {LegalChangeRuleType} from '@archi/types'
import {ADMIN_TOOLS} from '@/admin/adminRoutes'
import type {RuleField} from './ruleRowFilters'

interface RuleListKind {
  type: LegalChangeRuleType
  title: string
  fields: {key: RuleField; label: string}[]
  /** 목록 첫 칸에 크게 적을 값. 전국 규칙은 지자체 대신 용도지역을 적는다 */
  place: 'jurisdiction' | 'zones'
  notice?: {title: string; description: string}
}

const JURISDICTION = {key: 'jurisdiction', label: '지자체'} as const
const USES = {key: 'uses', label: '건축물 용도'} as const
const STATUS = {key: 'verificationStatus', label: '검증 상태'} as const

export const RULE_LISTS = {
  setback: {
    type: '대지안의공지',
    title: ADMIN_TOOLS.setback.label,
    fields: [JURISDICTION, USES, {key: 'category', label: '경계선'}, STATUS],
    place: 'jurisdiction',
  },
  openSpace: {
    type: '공개공지',
    title: ADMIN_TOOLS.openSpace.label,
    fields: [JURISDICTION, USES, STATUS],
    place: 'jurisdiction',
  },
  buildingUse: {
    type: '건물용도',
    title: ADMIN_TOOLS.buildingUse.label,
    fields: [
      {key: 'zones', label: '용도지역'},
      USES,
      {key: 'category', label: '건축 가능 여부'},
      STATUS,
    ],
    place: 'zones',
    notice: {
      title: '시행령 기준만 있습니다',
      description:
        '국토계획법 시행령 별표 2~22를 옮긴 기준입니다. ‘조례로 정함’인 용도의 지자체별 기준은 아직 규칙으로 옮기지 않았으므로 도시·군계획 조례에서 확인하세요.',
    },
  },
} satisfies Record<string, RuleListKind>

export type RuleListName = keyof typeof RULE_LISTS
