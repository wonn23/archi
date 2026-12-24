/** 공개공지 규칙의 형태. 수치는 모두 10진 문자열이다(부동소수점 금지). */
import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'

/** 용도만으로 가릴 수 없는 대상 조건(예: 16층 이상인 건축물) */
export interface OpenSpaceCondition {
  label: string
  /** 지상 층수로 가릴 수 있으면 그 층수. 없으면 null */
  minFloors: number | null
}

/** 설치 대상 용도와 최소 바닥면적 */
export interface OpenSpaceTarget {
  /** 건축법 시행령 별표 1의 이름. condition이 있을 때만 비울 수 있고, 비우면 모든 용도다 */
  uses: string[]
  /** uses 가운데 대상에서 빼는 용도 */
  excludedUses: string[]
  /** 이 면적(㎡) 이상이면 대상이다 */
  minFloorAreaSqm: string
  /** 입력한 용도만으로 가릴 수 없어 화면에 안내할 조건(예: 여객용만 해당). 없으면 null */
  note: string | null
  /** 이 조건도 맞아야 대상이다 */
  condition?: OpenSpaceCondition
}

/**
 * 규모와 비율을 정할 때 재는 면적.
 * 용도별바닥면적은 '해당 용도로 쓰는 바닥면적의 합계', 연면적합계는 '연면적 합계'라고 적은 조례다.
 */
export type OpenSpaceAreaBase = '용도별바닥면적' | '연면적합계'

/** fromSqm 이상부터 다음 구간 전까지의 비율. 하한이 없는 첫 구간은 '0'이다 */
export interface OpenSpaceBand {
  fromSqm: string
  percent: string
}

/**
 * 대지면적에 대한 공개공지등 면적의 비율(%).
 * 용도 자리에는 대상 조건의 이름(예: '16층 이상인 건축물')도 올 수 있다.
 */
export type OpenSpaceRatio =
  | {kind: '단일'; percent: string}
  /** 작은 구간 순. untilSqm이 있으면 그 면적부터는 조례가 비율을 정하지 않은 것이다 */
  | {kind: '면적구간'; bands: OpenSpaceBand[]; untilSqm?: string}
  | {kind: '용도별'; items: Array<{use: string; percent: string}>}
  | {
      kind: '용도별면적구간'
      items: Array<{uses: string[]; bands: OpenSpaceBand[]}>
    }

/** 설치 기준. 조례에 없는 값은 null */
export interface OpenSpaceInstallation {
  /** 최대 개소 수 */
  maxPlaces: number | null
  /** 1개소 최소 면적(㎡) */
  minPlaceAreaSqm: string | null
  /** 최소 폭(m) */
  minWidthM: string | null
  /** 필로티 유효높이(m) */
  minPilotiHeightM: string | null
}

/**
 * 완화 산식.
 * - 설치면적비율: [1 + 공개공지 면적 ÷ 대지면적] × 기준
 * - 초과면적비율: [1 + (공개공지 면적 − 의무 면적) ÷ 대지면적] × 기준
 * - 상한만: 산식 없이 배수의 상한만 정함
 * - 원문만: 구조로 옮기지 못함
 */
export interface OpenSpaceRelaxation {
  kind: '설치면적비율' | '초과면적비율' | '상한만' | '원문만'
  metrics: Array<'용적률' | '높이'>
  /** 완화 상한 배수(예: '1.2'). 조례에 없으면 null */
  maxMultiplier: string | null
  /** 완화를 정한 부분의 원문 */
  text: string
}

/** 조경면적을 공개공지등의 면적으로 넣을 수 있는지 */
export type OpenSpaceLandscaping = '가능' | '불가' | '조건부' | '규정없음'

/** 판정 함수가 받는 규칙 */
export interface OpenSpaceRuleData {
  authorityLevel: ReviewAuthorityLevel
  /** 조례를 정한 지자체(예: '경상북도 김천시'). 법률·시행령은 '전국' */
  jurisdiction: string
  targets: OpenSpaceTarget[]
  areaBase: OpenSpaceAreaBase
  /** 의무 비율. 법률·시행령은 비율을 정하지 않으므로 null */
  ratio: OpenSpaceRatio | null
  installation: OpenSpaceInstallation | null
  relaxation: OpenSpaceRelaxation | null
  landscapingIncluded: OpenSpaceLandscaping
  /** 위 구조로 옮기지 못한 산입 기준·예외의 요약 */
  notes: string[]
  sourceTitle: string
  sourceArticle: string
  sourceUrl: string
  sourceText: string
  effectiveFrom: string
  effectiveTo: string | null
  verificationStatus: RegulationRuleVerificationStatus
}
