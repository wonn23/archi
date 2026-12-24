/** 법제처 현행연혁코드. 법령 목록 조회의 조건과 응답에 쓴다. 저장하는 시행 상태는 EnforcementStatus다 */
export const LAW_STATUSES = ['연혁', '시행예정', '현행'] as const

export type LawStatus = (typeof LAW_STATUSES)[number]
