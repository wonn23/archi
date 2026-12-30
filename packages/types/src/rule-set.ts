import type {LegalChangeRuleType} from './legal-change.ts'
import type {RegulationRuleVerificationStatus} from './regulation-limit.ts'
import type {ReviewAuthorityLevel} from './review-item.ts'

/** 운영 화면의 규칙 목록 한 행(GET /api/rules). 저장된 조건과 값을 사람이 읽는 문장으로 옮겼다. */
export interface RuleRow {
  review?: IndividualReview
  id: string
  ruleSetId: string
  /** 조례를 정한 지자체. 법률·시행령은 '전국' */
  jurisdiction: string
  authorityLevel: ReviewAuthorityLevel
  /** 종류 안의 구분. 예: 건축선, 인접 대지경계선, 건축할 수 있음, 조례로 정함 */
  category: string
  /** 비면 용도를 가리지 않는다 */
  uses: string[]
  excludedUses: string[]
  /** 비면 용도지역을 가리지 않는다 */
  zones: string[]
  excludedZones: string[]
  /** 용도·용도지역 밖의 조건. 모두 맞아야 한다 */
  conditions: string[]
  /** 규칙이 정한 값. 첫 줄이 대표값이다 */
  values: string[]
  notes: string[]
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  promulgationNo: string
  effectiveFrom: string // YYYY-MM-DD
  effectiveTo: null
  verificationStatus: RegulationRuleVerificationStatus
  /** 시행 중인 조문이 규칙을 만들 때와 다르면 그 안내. 같으면 null */
  revisionNote: string | null
}

export interface RulesQuery {
  type: LegalChangeRuleType
}

export type RuleSetReviewStatus = '초안' | '확인' | '폐기' | '미수집'

/** 규칙 묶음 하나. 사람이 원문과 대조해 확인하는 단위다. */
export interface RuleSetSummary {
  reviewCounts?: Record<IndividualReviewStatus, number>
  id: string
  type: LegalChangeRuleType
  jurisdiction: string
  status: RuleSetReviewStatus
  ruleCount: number
  /** 근거 법령·조례 이름 */
  sourceTitles: string[]
  /** 원문과 대조한 사람과 시각. 확인 전이면 null */
  checkedBy: string | null
  checkedAt: string | null // ISO 8601
}

/** 규칙을 만들 때 대조한 조문이나 별표의 글 */
export interface RuleSetBasisText {
  id: string
  sourceTitle: string
  article: string
  text: string
}

export interface RuleSetDetail extends RuleSetSummary {
  excludedRules?: {id: string; reason: string}[]
  note: string | null
  basis: RuleSetBasisText[]
  /** 오늘까지 시행된 근거가 없는 규칙은 빠져 ruleCount보다 적을 수 있다 */
  rules: RuleRow[]
}

/** 묶음을 원문과 대조했다고 적거나(확인) 되돌린다(초안). */
export interface RuleSetStatusChange {
  status: '초안' | '확인'
  checkedBy: string
}

export type IndividualReviewStatus =
  '초안' | '확인' | '수정필요' | '판단보류' | '재검토필요' | '폐기'

export interface IndividualReview {
  status: IndividualReviewStatus
  version: number
  token: string
  checkedBy: string | null
  checkedAt: string | null
  reason: string | null
  basisIds: string[]
  blockedReason: string | null
  pendingBasisIds?: string[]
}

export interface IndividualReviewChange {
  status: Exclude<IndividualReviewStatus, '재검토필요' | '폐기'>
  checkedBy: string
  reason: string
  version: number
  token: string
  requestId: string
}

export interface IndividualReviewEvent {
  status: IndividualReviewStatus
  previousStatus: IndividualReviewStatus
  checkedBy: string
  checkedAt: string
  reason: string
  version: number
  basisIds: string[]
}
