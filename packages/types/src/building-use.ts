/** 건물 용도 적합 검토 요청. 용도만 있어도 조회하고, 결과가 면적이나 층수에 달렸으면 더 넣을 값을 알려 준다. 응답은 ReviewItem이다. */
export interface BuildingUseReviewQuery {
  pnu: string
  /** 건축물 용도(예: '제2종 근린생활시설', '일반음식점') */
  buildingUse: string
  /** 해당 용도로 쓰는 바닥면적의 합계(㎡). 주차장 면적을 뺀다 */
  floorArea?: string
  /** 지상 층수 */
  groundFloors?: string
  /** 대지면적(㎡). 없으면 토지대장 면적 */
  siteArea?: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간) */
  referenceDate?: string
}
