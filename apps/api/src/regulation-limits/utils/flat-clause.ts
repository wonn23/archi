import type {RegulationRuleVerificationStatus} from '@archi/types'
import type {
  ClauseCondition,
  ClauseEffect,
  ClauseKind,
  ClauseObligation,
  ClauseScope,
} from '@/regulation-limits/seed/building-ordinances/clause'

/** 계산에 넣는 건축조례 조문 하나. 항목의 뜻은 시드의 BuildingOrdinanceClauseSeed와 같다 */
export interface FlatClause {
  id: string
  jurisdiction: string
  ordinanceTitle: string
  article: string
  serialNo: string
  promulgationNo: string
  sourceUrl: string
  sourceText: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
  extractedBy: string
  createdAt: Date
  kind: ClauseKind
  metric: string
  delegatedBy: string[]
  citesRepealedProvision: boolean
  scope: ClauseScope | null
  condition: ClauseCondition | null
  effect: ClauseEffect | null
  obligation: ClauseObligation
  note: string | null
}
