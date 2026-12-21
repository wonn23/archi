/** 법정 한도 조회 요청(GET /api/regulation-limits). */
export interface RegulationLimitsQuery {
  /** 필지고유번호(19자리) */
  pnu: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다. */
  referenceDate?: string
}

/** 건폐율, 용적률 */
export type RegulationLimitMetric = '건폐율' | '용적률'

/** 규칙을 정한 법령 단계. 시행령, 조례(도시·군계획조례) */
export type RegulationAuthorityLevel = '시행령' | '조례'

/** 규칙 검증 상태. 초안 초안, 원문 대조 원문대조, 실무자 승인 승인, 폐기 폐기 */
export type RegulationRuleVerificationStatus =
  | '초안'
  | '원문대조'
  | '승인'
  | '폐기'

/**
 * 산출 상태.
 * CONFIRMED 확정, NEEDS_REVIEW 검토필요(규칙 없음·용도지역 혼재·지구단위계획 등),
 * MANUAL_REVIEW 수동검토(규칙끼리 충돌), UNDETERMINABLE 판단불가(필수 입력 없음).
 */
export type RegulationLimitStatus =
  | 'CONFIRMED'
  | 'NEEDS_REVIEW'
  | 'MANUAL_REVIEW'
  | 'UNDETERMINABLE'

/** 한도의 근거가 된 규칙 하나. */
export interface RegulationLimitBasis {
  ruleId: string
  authorityLevel: RegulationAuthorityLevel
  sourceTitle: string // 법령·조례명
  sourceArticle: string // 조·항·호
  sourceUrl: string
  sourceText: string // 원문 발췌
  effectiveFrom: string // 시행일(YYYY-MM-DD)
  maxPercent: string
  minPercent: string | null // 위임 범위 하한(영 제85조의 "이상")
  verificationStatus: RegulationRuleVerificationStatus
}

/** 용도지역 하나의 한도. */
export interface RegulationZoneLimit {
  zoningDistrictName: string
  status: RegulationLimitStatus
  /** 한도(%). 산출하지 못하면 null */
  limitPercent: string | null
  /** limitPercent가 확정값이 아니라 참고값인지(조례 규칙 없음, 단서 조건 등) */
  isReferenceOnly: boolean
  basis: RegulationLimitBasis[]
  reasons: string[]
}

/** 건폐율 또는 용적률 하나의 결과. */
export interface RegulationMetricLimit {
  metric: RegulationLimitMetric
  status: RegulationLimitStatus
  /** 대지 전체에 적용할 한도(%). 용도지역이 하나이고 확정일 때만 있다. */
  limitPercent: string | null
  /** 대지면적 × 한도(㎡). 건축면적 상한 또는 용적률 산정용 연면적 상한. 반올림하지 않는다. */
  maxAreaSqm: string | null
  zones: RegulationZoneLimit[]
}

/** 법정 한도 조회 응답(GET /api/regulation-limits). 설계안과의 적합 판정은 하지 않는다. */
export interface RegulationLimits {
  pnu: string
  address: string | null // 법정동명. 적용할 조례를 정한다. 못 가져오면 null
  referenceDate: string
  status: RegulationLimitStatus
  siteAreaSqm: string | null // 토지대장 면적. 못 가져오면 null
  metrics: RegulationMetricLimit[]
  /** 대지 전체에 걸친 검토필요 사유 */
  siteReasons: string[]
  engineVersion: string
}

/** 규칙 테이블의 한 행(GET /api/regulation-limit-rules). 산출에 쓰는 규칙 원본이다. */
export interface RegulationLimitRuleRow {
  id: string
  metric: RegulationLimitMetric
  zoningDistrict: string
  authorityLevel: RegulationAuthorityLevel
  jurisdiction: string // 조례를 정한 지자체. 시행령은 '전국'
  maxPercent: string
  minPercent: string | null
  conditionNote: string | null // 적용 조건 설명. null이면 조건 없음
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  effectiveFrom: string
  effectiveTo: string | null // null이면 현행
  verificationStatus: RegulationRuleVerificationStatus
}

/** 건축조례 조문의 종류. 한도, 조건부한도(조건부 다른 한도), 적용제외, 적용대상, 위임(다른 계획에 맡김), 절차, 미구조화(값을 읽지 못함) */
export type BuildingOrdinanceClauseKind =
  | '한도'
  | '조건부한도'
  | '적용제외'
  | '적용대상'
  | '위임'
  | '절차'
  | '미구조화'

/** 건축조례 조문 테이블의 한 행(GET /api/building-ordinance-clauses). */
export interface BuildingOrdinanceClauseRow {
  id: string
  jurisdiction: string
  ordinanceTitle: string
  promulgationNo: string
  effectiveFrom: string
  effectiveTo: string | null // null이면 현행
  article: string
  kind: BuildingOrdinanceClauseKind
  metric: string
  delegatedBy: string[]
  citesRepealedProvision: boolean
  scope: object | null
  condition: object | null
  effect: object | null
  obligation: '필수' | '재량'
  sourceText: string
  sourceUrl: string
  verificationStatus: RegulationRuleVerificationStatus
  extractedBy: string
  note: string | null
}
