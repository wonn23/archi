/** 법정 한도 조회 요청(GET /api/regulation-limits). */
export interface RegulationLimitsQuery {
  /** 필지고유번호(19자리) */
  pnu: string
  /** 대지면적(㎡). 없으면 토지대장 면적 */
  siteArea?: string
  /** 용도지역별 계획 면적 배열을 직렬화한 JSON */
  zonePlans?: string
  buildingArea?: string
  floorAreaForFar?: string
  grossFloorArea?: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간)이다. */
  referenceDate?: string
}

/** 계산에 쓴 대지면적의 출처 */
export type SiteAreaSource = '입력' | '토지대장'

/** 건폐율, 용적률 */
export type RegulationLimitMetric = '건폐율' | '용적률'

/** 규칙을 정한 법령 단계. 시행령, 조례(도시·군계획조례) */
export type RegulationAuthorityLevel = '시행령' | '조례'

/** 규칙 검증 상태. 초안 초안, 원문 대조 원문대조, 실무자 승인 승인, 폐기 폐기 */
export type RegulationRuleVerificationStatus =
  '초안' | '원문대조' | '승인' | '폐기'

/**
 * 산출 상태.
 * CONFIRMED 확정, NEEDS_REVIEW 검토필요(규칙 없음·용도지역 혼재·지구단위계획 등),
 * MANUAL_REVIEW 수동검토(규칙끼리 충돌), UNDETERMINABLE 판단불가(필수 입력 없음).
 */
export type RegulationLimitStatus =
  'CONFIRMED' | 'NEEDS_REVIEW' | 'MANUAL_REVIEW' | 'UNDETERMINABLE'

/**
 * 규칙의 근거 조문이 기준일에 시행 중인 버전에서도 그대로인지.
 * 연결안됨: 기준일 시행본 또는 조문 연결이 없어 판단하지 못한다.
 * 폐지됨: 기준일에 그 법령·조례가 폐지돼 시행 중인 버전이 없다.
 */
export type ProvisionRevisionResult =
  '변경없음' | '변경됨' | '삭제됨' | '연결안됨' | '폐지됨'

/** 바뀐 조문 하나의 옛 글과 새 글. */
export interface ProvisionChange {
  article: string // 조·항·호·목
  previousText: string | null // 규칙이 확인한 버전의 글. 그 버전에 없던 목이면 null
  currentText: string | null // 시행 중인 버전의 글. 그 버전에 없으면 null
}

/** 근거 조문의 개정 정보. */
export interface ProvisionRevision {
  result: ProvisionRevisionResult
  /** 기준일에 시행 중인 버전의 시행일(YYYY-MM-DD). 폐지됨이면 폐지 시행일, 연결안됨이면 null */
  effectiveFrom: string | null
  /** 그 버전의 원문 주소. 연결안됨이면 null */
  sourceUrl: string | null
  /** 바뀐 조문. 근거 조문이 그대로여도 상위 항·조나 하위 목이 바뀌면 그것이 들어간다 */
  changes: ProvisionChange[]
}

/** 단서가 한도를 다른 수치로 바꾸는지(한도변경), 그 호의 한도를 적용하지 않게 하는지(적용제외) */
export type RegulationLimitProvisoKind = '한도변경' | '적용제외'

/** 호 안에서 특정 조건일 때 한도를 달리 정하거나 적용에서 빼는 단서. 적용 사유가 있으면 검토를 보류한다. */
export interface RegulationLimitProviso {
  kind: RegulationLimitProvisoKind
  condition: string // 예: 시장정비사업구역
  maxPercent: string | null // 조건에 해당할 때의 상한(%). 단서에 수치가 없으면 null
  sourceText: string // 단서 원문
}

/** 한도의 근거가 된 규칙 하나. */
export interface RegulationLimitBasis {
  ruleId: string
  authorityLevel: RegulationAuthorityLevel
  jurisdiction: string
  sourceTitle: string // 법령·조례명
  sourceArticle: string // 조·항·호
  sourceUrl: string
  sourceText: string // 원문 발췌
  effectiveFrom: string // 시행일(YYYY-MM-DD)
  maxPercent: string
  minPercent: string | null // 위임 범위 하한(영 제85조의 "이상")
  /** 해당 여부를 사람이 확인할 단서. 없으면 빈 배열 */
  provisos: RegulationLimitProviso[]
  verificationStatus: RegulationRuleVerificationStatus
  revision: ProvisionRevision
}

export type RegulationReferenceKind =
  | '시행령위임범위'
  | '개정미검증'
  | '개정전'
  | '폐지전'
  | '조건별'
  | '일반상한'
  | '근거충돌'

export interface RegulationCandidate {
  condition: string
  limitPercent: string
  sourceArticle: string
}

export interface RegulationComparison {
  status:
    '한도산출' | '기준충족' | '기준초과' | '직접판단' | '확인필요' | '입력필요'
  planAreaSqm: string | null
  planPercent: string | null
  marginSqm: string | null
  marginPercentPoint: string | null
  reasons: string[]
}

/** 용도지역 하나의 한도. */
export interface RegulationZoneLimit {
  zoningDistrictName: string
  status: RegulationLimitStatus
  /** 한도(%). 산출하지 못하면 null */
  limitPercent: string | null
  /** limitPercent가 확정값이 아니라 참고값인지(조례 규칙 없음, 단서 조건, 근거 조문 개정 등) */
  isReferenceOnly: boolean
  referenceKind?: RegulationReferenceKind | null
  candidates?: RegulationCandidate[]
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
  comparison?: RegulationComparison
  zones: RegulationZoneLimit[]
}

/** 복수용도지역 판정의 근거 조문(법제처 원문). */
export interface MixedZoningBasis {
  sourceTitle: string // 법령명
  sourceArticle: string // 조·항
  sourceUrl: string
  sourceText: string // 원문
}

/** 용도지역별 참고 상한. */
export interface MixedZoningLimit {
  metric: RegulationLimitMetric
  /** 한도(%). 산출하지 못하면 null */
  limitPercent: string | null
  /** 복수 지역은 항상 참고값 */
  isReferenceOnly: boolean
}

/** 대지 안에서 용도지역 하나가 차지하는 부분. */
export interface MixedZoningPart {
  zoningDistrictName: string
  /** 필지 도형과 용도지역 도형의 교차 면적(㎡). 브이월드 도형으로 계산한 값 */
  geometryAreaSqm: string
  /** 교차 면적 ÷ 필지 도형 면적 × 100 */
  ratioPercent: string
  /** 비율 × 대지면적(㎡, 0.0001㎡ 반올림). 대지면적을 모르면 null */
  areaSqm: string | null
  limits: MixedZoningLimit[]
}

export interface ZonePlanInput {
  name: string
  buildingArea?: string
  floorAreaForFar?: string
}

export interface MixedPlanResult {
  status: '적합' | '부적합' | '확인필요' | '입력필요'
  planSqm: string | null
  /** 상한에서 계획을 뺀 면적. 지역별 적용 시 서로 상쇄하지 않는다. */
  marginSqm: string | null
  rows: {name: string; planSqm: string | null; marginSqm: string | null}[]
}

/** 복수 지역의 상한 면적(건축면적 또는 용적률 산정용 연면적). 추정 편입면적으로 계산한 참고값 */
export interface MixedZoningAreaLimit {
  review?: MixedPlanResult
  metric: RegulationLimitMetric
  /** 부분별 상한의 합(㎡). 한도를 모르는 부분이 있으면 null */
  totalSqm: string | null
  /** 지역별 일반 상한 환산 면적. 가중평균 시 합계의 산출 내역이며 구 응답은 빈 배열 */
  parts: {zoningDistrictName: string; maxAreaSqm: string | null}[]
}

/** 둘 이상의 용도지역에 걸친 대지의 부분별 면적(법 제84조, 영 제94조). */
export interface MixedZoning {
  /** 면적이 브이월드 추정값이라 항상 NEEDS_REVIEW */
  status: RegulationLimitStatus
  /** 검토 사유(추정 면적, 미분류 비율, 대장 면적 차이 등) */
  reasons: string[]
  basis: MixedZoningBasis[]
  /** 추정 최소 부분. 경계·중첩 불확실 시 null. 면적은 대지면적으로 환산한 면적(대지면적을 모르면 도형 면적) */
  smallestPart: null | {zoningDistrictName: string; areaSqm: string}
  /** 넓은 순 */
  parts: MixedZoningPart[]
  /** 가장 작은 부분이 330㎡ 이하일 때 가중평균한 대지 전체 참고 상한. 사용자가 판단할 대지이면 null. 구 응답에는 없다 */
  averageLimits?: MixedZoningLimit[] | null
  /** 상한 면적. 산정 면적이 없거나 도형 배분을 신뢰할 수 없으면 null. 구 응답에는 없다 */
  areaLimits?: MixedZoningAreaLimit[] | null
  /** 필지 도형 면적(㎡) */
  parcelGeometryAreaSqm: string
  /** 어느 용도지역 도형에도 속하지 않는 필지 비율(%) */
  unassignedPercent: string
  /** 용도지역 도형끼리 겹쳐 두 번 센 면적의 필지 비율(%) */
  overlapPercent: string
  /** 부분 면적을 계산한 대지면적(㎡). 입력한 면적, 없으면 토지대장 면적. 둘 다 없으면 null */
  siteAreaSqm: string | null
  /** 토지대장 면적(㎡). 없으면 null */
  registerAreaSqm: string | null
  /** (필지 도형 면적 - 토지대장 면적) ÷ 토지대장 면적 × 100. 대장 면적이 없으면 null */
  areaDiffPercent: string | null
}

/** 도형 경계 오차로 보고 용도지역 판정에서 뺀 조각. */
export interface ZoningSliver {
  zoningDistrictName: string
  /** 필지 도형과 용도지역 도형의 교차 면적(㎡, 0.0001㎡ 반올림) */
  geometryAreaSqm: string
}

/** 법정 한도 조회 응답(GET /api/regulation-limits). 설계안과의 적합 판정은 하지 않는다. */
export interface RegulationLimits {
  pnu: string
  address: string | null // 법정동명. 적용할 조례를 정한다. 못 가져오면 null
  referenceDate: string
  status: RegulationLimitStatus
  siteAreaSqm: string | null // 계산에 쓴 대지면적. 입력한 면적, 없으면 토지대장 면적. 둘 다 없으면 null
  siteAreaSource: SiteAreaSource | null // 대지면적을 모르면 null
  metrics: RegulationMetricLimit[]
  /** 대지 전체에 걸친 검토필요 사유 */
  siteReasons: string[]
  siteNotes?: string[]
  mixedBasis?: MixedZoningBasis[]
  /** 용도지역이 둘 이상일 때의 부분별 면적. 하나이거나 도형을 가져오지 못하면 null */
  mixedZoning: MixedZoning | null
  /** 제외한 조각. 1㎡ 미만이면서 필지의 1% 미만인 부분이다. 없으면 빈 배열 */
  slivers: ZoningSliver[]
  /** 사람이 원문과 대조하기 전인 초안 규칙으로 계산했는지. 구 응답에는 없다 */
  usesDraftRules?: boolean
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
  /** 해당 여부를 사람이 확인할 단서. 없으면 빈 배열 */
  provisos: RegulationLimitProviso[]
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
  '한도' | '조건부한도' | '적용제외' | '적용대상' | '위임' | '절차' | '미구조화'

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
