import type {
  RegulationAuthorityLevel,
  RegulationRuleVerificationStatus,
} from './regulation-limit.ts'

/** 부설주차장 최소 대수 산출 요청. 면적은 10진 문자열로 받는다. */
export interface ParkingRequirementQuery {
  pnu: string
  /** 건축물 용도(예: '공공업무시설', '일반음식점') */
  buildingUse: string
  /** 시설면적(㎡). 공용면적을 포함하고 주차를 위한 시설의 바닥면적은 뺀다 */
  facilityAreaSqm: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간) */
  referenceDate?: string
}

/** 확인필요: 관할 조례가 없거나, 예외·입력에 없는 값 때문에 대수를 확정할 수 없음 */
export type ParkingRequirementStatus = '확정' | '확인필요'

/** 산출에 쓴 별표의 한 호 */
export interface ParkingRequirementEvidence {
  ruleId: string
  authorityLevel: RegulationAuthorityLevel
  jurisdiction: string
  sourceTitle: string
  /** 예: '제17조제1항, 별표 6 제2호' */
  sourceArticle: string
  sourceUrl: string
  /** 별표의 시설물 칸 원문 */
  facilityText: string
  /** 별표의 설치기준 칸 원문 */
  criteriaText: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
  /** 이 기준으로 계산한 대수. 시설면적으로 계산할 수 없으면 null */
  spaces: number | null
  /** 정수로 만들기 전의 실제 계산값(10진 문자열). 화면에서 반올림해 보여준다 */
  rawSpaces: string | null
  calculation: string | null
}

export interface ParkingRequirement {
  status: ParkingRequirementStatus
  /** 최소 대수. 시설면적만으로 계산할 수 없으면 null */
  minSpaces: number | null
  /** 정수로 만들기 전의 실제 계산값(10진 문자열). 화면에서 반올림해 보여준다 */
  rawSpaces: string | null
  /** 계산식. 값은 반올림하지 않는다(예: '999㎡ ÷ 400㎡ = 2.4975 → 2대') */
  calculation: string | null
  /** 최소 대수를 낸 기준. 시행령이면 관할 조례가 없어 보여주는 참고값이다 */
  basisLevel: RegulationAuthorityLevel | null
  /** 조례를 고른 관할(예: '경기도 수원시'). 없으면 null */
  jurisdiction: string | null
  address: string | null
  buildingUse: string
  facilityAreaSqm: string
  referenceDate: string
  /** 첫째가 최소 대수의 근거다. 조례로 산출하면 비교용으로 시행령 기준이 뒤따른다 */
  evidence: ParkingRequirementEvidence[]
  /** 확인필요의 사유 */
  reasons: string[]
  /** 상태를 바꾸지 않는 참고 안내 */
  notices: string[]
  /** 사람이 원문과 대조하지 않은 초안 규칙을 썼는지. 없으면 알 수 없다 */
  usesDraftRules?: boolean
}

/** 규칙 테이블(시행령 별표 1·지자체 주차장 조례)의 한 행 */
export interface ParkingRequirementRuleRow {
  id: string
  authorityLevel: RegulationAuthorityLevel
  /** 조례를 정한 지자체(예: '경상북도 김천시'). 시행령은 '전국' */
  jurisdiction: string
  /** 조례가 기준을 나누는 구역(예: '동지역', '관리지역'). 나누지 않으면 '전체' */
  region: string
  /** 건축법 시행령 별표 1의 용도 이름 */
  uses: string[]
  /** uses 가운데 이 호에서 빼는 용도 */
  excludedUses: string[]
  /** 별표의 시설물 칸 원문 */
  facilityText: string
  /** 별표의 설치기준 칸 원문 */
  criteriaText: string
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  promulgationNo: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
}

/** 설치기준을 규칙으로 옮기지 못한 주차장 조례 */
export interface UncollectedParkingOrdinance {
  jurisdiction: string
  title: string
  sourceUrl: string
  reason: string
}

export interface ParkingRequirementRules {
  rules: ParkingRequirementRuleRow[]
  uncollected: UncollectedParkingOrdinance[]
}
