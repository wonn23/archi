/** 부설주차장 설치기준 규칙. 지역별 차이는 모두 이 데이터로 표현하고 엔진은 지역을 알지 못한다. */
import type {
  RegulationAuthorityLevel,
  RegulationRuleVerificationStatus,
} from '@archi/types'

/**
 * 면적 구간. 시설면적이 overSqm을 넘는 마지막 구간을 쓴다.
 * 대수 = baseSpaces + (시설면적 − overSqm) ÷ sqmPerSpace. sqmPerSpace가 null이면 baseSpaces 그대로다.
 * 수치는 10진 문자열, 앞 구간의 누적 대수처럼 나누어떨어지지 않는 값은 분수 문자열("2000/150")이다.
 */
export interface AreaBand {
  overSqm: string
  baseSpaces: string
  sqmPerSpace: string | null
}

/** 면적구간: 시설면적으로 계산. 면제: 설치하지 않을 수 있음(0대). 별도기준: 세대·홀·타석·정원 등 시설면적 밖의 값이 필요함 */
export type ParkingFormula =
  | {kind: '면적구간'; bands: AreaBand[]}
  | {kind: '면제'}
  | {kind: '별도기준'; note: string}

/** 적은 항목이 모두 맞으면 note를 사유로 확인필요로 둔다. 항목이 없으면 따지지 않는다. */
export interface ReviewCondition {
  /** 용도 분류 이름(building-uses.ts) */
  uses?: string[]
  exceptUses?: string[]
  /** 법정동명의 앞부분 */
  addressPrefixes?: string[]
  zones?: string[]
  belowSqm?: string
  note: string
}

/** 조례가 한 지자체 안에서 기준을 나누는 구역 */
export type ParkingRegion = '전체' | '동지역' | '읍면지역'

/** 별표의 '그 밖의 건축물'. uses에 이 값만 두면 다른 호에 없는 용도에 적용한다. */
export const OTHER_USES = '그 밖의 건축물'

export interface ParkingRuleData {
  id: string
  authorityLevel: RegulationAuthorityLevel
  jurisdiction: string
  region: ParkingRegion
  uses: string[]
  excludedUses: string[]
  formula: ParkingFormula
  reviewConditions: ReviewCondition[]
  /** 조례가 부설주차장 설치대상으로 정한 관리지역(법 제19조제1항) */
  managementZones: string[]
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  facilityText: string
  criteriaText: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
}
