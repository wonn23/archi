/** 법제처 법령·자치법규 조회의 rrClsCd 파라미터 값(법령 제개정 종류) */
export const REVISION_TYPES = {
  '300201': '제정',
  '300202': '일부개정',
  '300203': '전부개정',
  '300204': '폐지',
  '300205': '폐지제정',
  '300206': '일괄개정',
  '300207': '일괄폐지',
  '300208': '타법개정',
  '300209': '타법폐지',
  '300214': '기타',
} as const

export type RevisionTypeCode = keyof typeof REVISION_TYPES

/** 폐지를 뜻하는 제개정구분명. '폐지제정'은 옛것을 없애고 새로 제정한 것이라 넣지 않는다 */
export const ABOLITION_TYPES: string[] = [
  REVISION_TYPES['300204'],
  REVISION_TYPES['300207'],
  REVISION_TYPES['300209'],
]

/** 폐지된 버전인지. 법령과 자치법규가 제개정구분명을 같이 쓴다. 폐지 행의 본문에도 조문이 들어 있어 이것으로 걸러야 한다 */
export const isAbolished = (revisionType: string): boolean =>
  ABOLITION_TYPES.includes(revisionType)
