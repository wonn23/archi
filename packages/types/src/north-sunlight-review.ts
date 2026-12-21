import type {RegulationRuleVerificationStatus} from './regulation-limit.ts'

/** 정북 일조 높이제한 판정 요청. 설계값은 10진 문자열로 받는다. */
export interface NorthSunlightReviewQuery {
  pnu: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간) */
  referenceDate?: string
  /** 건축물 최고 높이(m) */
  buildingHeightM: string
  /** 건축물에서 정북방향 인접대지경계선까지 가장 가까운 거리(m) */
  northBoundaryDistanceM: string
  /** 층수. 면제 조건(2층 이하 등)을 따질 때 쓴다 */
  floors?: string
  /** 건축물 용도(예: '아파트', '다세대주택'). 아파트·공동주택 단서를 따질 때 쓴다 */
  buildingUse?: string
}

/** COMPLIANT 적합, NON_COMPLIANT 부적합, NEEDS_REVIEW 검토필요, NOT_APPLICABLE 해당없음 */
export type NorthSunlightVerdict =
  | 'COMPLIANT'
  | 'NON_COMPLIANT'
  | 'NEEDS_REVIEW'
  | 'NOT_APPLICABLE'

/** APPLIES 적용, NOT_APPLICABLE 미적용, UNKNOWN 사실 확인 필요 */
export type NorthSunlightApplicability = 'APPLIES' | 'NOT_APPLICABLE' | 'UNKNOWN'

/** 판정에 쓴 조문 하나(법규검토서의 근거 카드 하나) */
export interface NorthSunlightEvidence {
  clauseId: string
  /** LIMIT 한도, ALT_LIMIT 조건부 다른 한도, EXEMPT 적용 제외 */
  kind: string
  jurisdiction: string
  ordinanceTitle: string
  article: string
  effectiveFrom: string
  sourceText: string
  sourceUrl: string
  verificationStatus: RegulationRuleVerificationStatus
  /** MUST 하여야 한다, MAY 할 수 있다 */
  obligation: string
  applicability: NorthSunlightApplicability
  /** 적용·미적용·확인 필요의 사유 */
  applicabilityReason: string
  /** 기준 문장(예: '높이 10m 초과 부분: 높이의 1/2 이상') */
  criteria: string[]
  /** 계산식(예: '14m × 1/2 = 7m'). 계산하지 않은 조문은 null */
  calculation: string | null
}

export interface NorthSunlightReview {
  verdict: NorthSunlightVerdict
  /** 근거가 원문 대조 전(DRAFT)이라 검토필요로 둘 때, 그 근거로 계산한 잠정 판정. 아니면 null */
  provisionalVerdict: NorthSunlightVerdict | null
  referenceDate: string
  /** 조문을 고른 관할(예: '경상북도 김천시'). 못 고르면 null */
  jurisdiction: string | null
  zoningDistricts: string[]
  buildingHeightM: string
  actualDistanceM: string
  /** 필요한 이격거리(m). 계산하지 못하면 null */
  requiredDistanceM: string | null
  /** 실제 이격거리에서 지을 수 있는 최고 높이(m). 제한이 없으면 null */
  maxHeightAtDistanceM: string | null
  evidence: NorthSunlightEvidence[]
  /** 검토필요·해당없음의 사유 */
  reasons: string[]
  /** 판정을 바꾸지 않는 참고 안내 */
  notices: string[]
}
