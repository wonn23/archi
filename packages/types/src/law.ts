/** 법령 한 개(법령명)를 법제처에서 조회해 저장한 결과. */
export interface LawSyncResult {
  /** 조회한 법령명 */
  lawName: string
  /** 법령명이 정확히 일치해 저장(새로 넣거나 갱신)한 시행일별 버전 수 */
  savedCount: number
}

/** 법제처 현행법령(시행일) 본문 조회 응답. 법제처가 준 JSON을 그대로 전달한다. */
export interface LawDetail {
  [key: string]: unknown
}
