/** 법제처 목록 조회의 sort 파라미터 값(법령·자치법규 공통) */
export const LAW_SORTS = [
  'lasc',
  'ldes',
  'dasc',
  'ddes',
  'nasc',
  'ndes',
  'efasc',
  'efdes',
] as const

export type LawSort = (typeof LAW_SORTS)[number]
