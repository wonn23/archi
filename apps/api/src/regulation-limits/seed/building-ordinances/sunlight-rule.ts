/**
 * 지자체 건축조례의 '일조 등의 확보를 위한 건축물의 높이 제한'(건축법 제61조제1항 위임분) 규칙.
 * 지자체 하나 = sunlight/ 파일 하나. 이번 단계에서는 DB에 넣지 않고 원문에서 읽은 값만 모은다.
 */

import type {CollectedClause} from './clause'

/** 정북방향 인접 대지경계선에서 띄어야 하는 거리 */
export type SunlightDistance =
  | {kind: 'FIXED_M'; valueM: string}
  // ratio는 분수 문자열이다(예: '2분의 1' → '1/2'). 3분의 1처럼 10진수로 끝나지 않는 값이 있어 분수로 둔다
  | {kind: 'HEIGHT_RATIO'; ratio: string}

export interface SunlightTier {
  /** 이 높이를 초과하는 부분(m). 아래 끝이 없으면 null */
  heightFromM: string | null
  /** 이 높이 이하인 부분(m). 위 끝이 없으면 null */
  heightToM: string | null
  distance: SunlightDistance
}

/** 법 제61조제4항에 따라 일조 높이 제한을 적용하지 않는 건축물 */
export interface SunlightExemption {
  /** 면제 항(예: '제31조제4항') */
  article: string
  /** 'N층 이하'의 N. 원문에서 읽지 못하면 null */
  maxFloors: string | null
  /** '높이가 N미터 이하'의 N. 원문에서 읽지 못하면 null */
  maxHeightM: string | null
  /** 면제 항의 각 호 원문 */
  conditions: string[]
}

export interface SunlightRule {
  /** 브이월드 법정동명의 앞부분과 같게 쓴다(예: '경상북도 김천시'). 도시계획 조례 시드와 같은 이름 */
  jurisdiction: string
  /** 조례명 */
  ordinanceTitle: string
  /** 자치법규일련번호 */
  officialId: string
  promulgationNo: string
  /** 읽은 현행본의 시행일(YYYY-MM-DD) */
  effectiveFrom: string
  /** 구간을 읽은 항(예: '제36조제1항') */
  article: string
  tiers: SunlightTier[]
  exemption: SunlightExemption | null
  /** 구간·면제 항을 뺀 나머지 항(채광창 거리, 인동거리, 복합형 상가 높이 비율, 적용제외 등)과 일조 특례 조의 레코드 */
  clauses: CollectedClause[]
  /** 구간 항이 인용한 상위 조문(예: '법 제61조제1항', '영 제86조제1항') */
  citedProvisions: string[]
  /** 영 제86조제1항(2026-11-10 삭제)을 인용하면 true */
  citesRepealedProvision: boolean
  /** 구간 항과 면제 항의 원문(개정 표시 포함) */
  sourceText: string
  sourceUrl: string
  verification: 'SOURCE_CHECKED'
  note: string | null
}

/** 규칙을 확정하지 못한 지자체. 값을 추측해 채우지 않고 사유만 남긴다 */
export interface UnresolvedSunlightRule {
  jurisdiction: string
  reason: string
  /** 찾은 조례가 있으면 남긴다 */
  ordinanceTitle: string | null
  officialId: string | null
  /** 찾은 일조 조(예: '제41조') */
  article: string | null
}

export type SunlightRuleEntry =
  | {status: 'RESOLVED'; rule: SunlightRule}
  | {status: 'UNRESOLVED'; unresolved: UnresolvedSunlightRule}

export const defineSunlightRule = (entry: SunlightRuleEntry) => entry
