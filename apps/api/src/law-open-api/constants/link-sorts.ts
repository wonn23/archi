/** 법령·자치법규 연계 목록 조회의 sort 파라미터 값. 법령 목록 조회와 달리 시행일자 정렬이 없다 */
export const LINK_SORTS = [
  'lasc',
  'ldes',
  'dasc',
  'ddes',
  'nasc',
  'ndes',
] as const

export type LinkSort = (typeof LINK_SORTS)[number]
