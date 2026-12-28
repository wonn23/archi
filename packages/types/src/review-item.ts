import type {RegulationRuleVerificationStatus} from './regulation-limit.ts'

/**
 * 검토 항목의 결과. 해당·해당없음은 의무가 있는지만 뜻하고, 설계값이 기준을 지키는지는 뜻하지 않는다.
 * - 적합·부적합: 건물 용도처럼 의무가 아니라 허용되는지를 보는 항목에만 쓴다.
 * - 직접판단: 자료는 다 있지만 해석에 따라 결과가 갈린다. 경우별 결과만 보여 주고 고르지 않는다.
 * - 확인필요: 조례 미수집처럼 자료가 없어 결과를 낼 수 없다.
 */
export type ReviewApplicability =
  '해당' | '해당없음' | '적합' | '부적합' | '직접판단' | '확인필요'

/** 설치 의무가 있는지를 보는 항목의 결과 */
export type ReviewObligation = Exclude<ReviewApplicability, '적합' | '부적합'>

/** 근거의 법령 단계 */
export type ReviewAuthorityLevel = '법률' | '시행령' | '조례'

/** 직접 판단할 것에서 갈리는 경우 하나 */
export interface ReviewJudgmentCase {
  label: string
  applicability: ReviewApplicability
  /** 이 경우의 값과 계산 요약 */
  result: string
}

/** 화면을 보는 사람이 판단할 것 하나 */
export interface ReviewJudgment {
  /** 예: '어느 용도지역 기준으로 볼지' */
  question: string
  cases: ReviewJudgmentCase[]
  /** 참고 조문이나 설명 */
  reference: string | null
}

/** 근거 조문 하나 */
export interface ReviewSource {
  authorityLevel: ReviewAuthorityLevel
  jurisdiction: string
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  effectiveFrom: string
  /** 기준 요약 */
  summary: string[]
  /** 조문 원문 */
  sourceText: string
  verificationStatus: RegulationRuleVerificationStatus
}

/** 지구단위계획구역 안내 */
export interface ReviewDistrictPlan {
  inDistrictPlanArea: boolean
  message: string
}

/** 모든 검토 항목이 함께 쓰는 결과 틀 */
export interface ReviewItem {
  /** 예: 'open-space' */
  key: string
  /** 예: '대지및배치' */
  category: string
  title: string
  applicability: ReviewApplicability
  /** 접힌 상태에서 보여 줄 핵심 값(예: '292.98㎡ 이상') */
  headline: string | null
  /** 최종 기준 */
  conclusions: string[]
  calculation: string | null
  legalBasis: ReviewSource[]
  /** 지구단위계획구역이 아니면 null */
  districtPlan: ReviewDistrictPlan | null
  judgments: ReviewJudgment[]
  /** 확인필요 사유 */
  reasons: string[]
  /** 상태를 바꾸지 않는 안내 */
  notices: string[]
  /** 사람이 원문과 대조하지 않은 초안 규칙으로 판정했는지. 없으면 알 수 없다 */
  usesDraftRules?: boolean
}
