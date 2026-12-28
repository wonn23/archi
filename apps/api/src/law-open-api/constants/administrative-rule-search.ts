// 법제처 행정규칙 목록 조회의 조건 값과 코드

/** 검색 범위(법제처 search) */
export const ADMINISTRATIVE_RULE_SEARCH_SCOPE_CODES = {
  행정규칙명: '1',
  본문: '2',
} as const

/** 현행만 찾을지, 지난 버전까지 찾을지(법제처 nw). 전체버전에는 현행도 들어 있다 */
export const ADMINISTRATIVE_RULE_VERSION_SCOPE_CODES = {
  현행: '1',
  전체버전: '2',
} as const

/** 행정규칙 종류(법제처 knd) */
export const ADMINISTRATIVE_RULE_KIND_CODES = {
  훈령: '1',
  예규: '2',
  고시: '3',
  공고: '4',
  지침: '5',
  기타: '6',
} as const

export type AdministrativeRuleSearchScope =
  keyof typeof ADMINISTRATIVE_RULE_SEARCH_SCOPE_CODES
export type AdministrativeRuleVersionScope =
  keyof typeof ADMINISTRATIVE_RULE_VERSION_SCOPE_CODES
export type AdministrativeRuleKind = keyof typeof ADMINISTRATIVE_RULE_KIND_CODES
