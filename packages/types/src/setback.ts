/** 대지 안의 공지 검토 요청. 면적은 10진 문자열로 받는다. 응답은 ReviewItem이다. */
export interface SetbackReviewQuery {
  pnu: string
  /** 건축물 용도(예: '공공업무시설', '판매시설') */
  buildingUse: string
  /** 연면적(㎡). 주차장 면적을 포함한다 */
  grossFloorArea: string
  /** 지상 층수. 조례가 층수로 거리를 정한 경우(예: 16층 이상)를 가릴 때 쓴다 */
  groundFloors?: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간) */
  referenceDate?: string
}
