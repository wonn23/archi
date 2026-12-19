/** 자치법규 조회 대상 한 건을 법제처에서 조회해 저장한 결과. */
export interface OrdinanceSyncResult {
  /** 조회한 검색어 */
  keyword: string
  /** 저장(새로 넣거나 갱신)한 자치법규 버전 수 */
  savedCount: number
}
