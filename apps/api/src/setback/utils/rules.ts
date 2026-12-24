/** 대지 안의 공지 규칙의 형태. 수치는 모두 10진 문자열이다(부동소수점 금지). */
import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'
import type {ZoningDistrict} from '@/regulation-limits/utils/zoning-districts'

/** 거리를 재기 시작하는 선 */
export type SetbackBoundary = '건축선' | '인접대지경계선'

/** 거리를 재는 건축물의 위치 */
export type SetbackMeasuredFrom = '건축물각부분' | '외벽선' | '처마선'

/**
 * 용도·면적·용도지역 밖의 조건.
 * - 층수: 입력한 지상 층수로 가린다.
 * - 산업단지: 토지이용계획으로 가린다.
 * - 스프링클러, 도로접면, 구역, 기타: 대지 정보로 알 수 없다. 결과가 갈릴 때만 직접판단으로 둔다.
 * - 해석: 별표 문장이 두 가지로 읽혀 이 행이 적용되는지 정하지 못한다. 결과가 갈릴 때만 직접판단으로 둔다.
 * - 별도대상: 입력한 용도로는 나타나지 않는 건축물(예: 한옥). 판정에 쓰지 않고 안내만 한다.
 */
export type SetbackConditionKind =
  | '층수'
  | '스프링클러'
  | '산업단지'
  | '도로접면'
  | '구역'
  | '기타'
  | '해석'
  | '별도대상'

export interface SetbackCondition {
  kind: SetbackConditionKind
  label: string
  effect: '맞으면적용' | '맞으면제외'
  /** 층수일 때만 값이 있다 */
  minFloors: number | null
}

/** 거리 하나. 한 행의 조건은 모두 '그리고'로 본다. */
export interface SetbackRuleData {
  authorityLevel: ReviewAuthorityLevel
  /** 조례를 정한 지자체(예: '경상북도 김천시'). 법률·시행령은 '전국' */
  jurisdiction: string
  boundary: SetbackBoundary
  /** 별표의 위치(예: '제1호다목-1') */
  itemKey: string
  /** 건축법 시행령 별표 1의 이름. 비면 모든 용도 */
  uses: string[]
  excludedUses: string[]
  /** 이상(㎡). 조례가 '200㎡ 초과'로 적었으면 200.01 */
  minFloorAreaSqm: string | null
  /** 미만(㎡). 조례가 '200㎡ 이하'로 적었으면 200.01 */
  maxFloorAreaSqm: string | null
  /** 비면 제한 없음 */
  zones: ZoningDistrict[]
  excludedZones: ZoningDistrict[]
  conditions: SetbackCondition[]
  /** '그 밖의 모든 건축물'. 다른 행이 하나도 맞지 않을 때만 쓴다 */
  isFallback: boolean
  /** 띄어야 할 거리(m). 다른 법을 따르라고만 적었으면 null */
  distanceM: string | null
  /** 시행령이 정한 범위의 상한(m). 조례는 null */
  maxDistanceM: string | null
  measuredFrom: SetbackMeasuredFrom
  /** 별표의 대상 칸 원문 */
  facilityText: string
  /** 별표의 기준 칸 원문 */
  criteriaText: string
  /** 구조로 옮기지 못한 단서. 이 행이 쓰이면 화면에 안내한다 */
  notes: string[]
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
}
