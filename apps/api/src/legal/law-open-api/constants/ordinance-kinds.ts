/** 법제처 자치법규 조회의 knd 파라미터 값(법령종류) */
export const ORDINANCE_KINDS = {
  '30001': '조례',
  '30002': '규칙',
  '30003': '훈령',
  '30004': '예규',
  '30006': '기타',
  '30010': '고시',
  '30011': '의회규칙',
} as const

export type OrdinanceKindCode = keyof typeof ORDINANCE_KINDS
