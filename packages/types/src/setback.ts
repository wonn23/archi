import type {ReviewItem, ReviewObligation} from './review-item.ts'

/** 대지 안의 공지 검토 요청. 면적은 10진 문자열로 받는다. 응답은 SetbackReview다. */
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

/** 거리를 재기 시작하는 선 */
export type SetbackBoundary = '건축선' | '인접대지경계선'

/** 띄어야 할 거리가 정해지는 경우 하나 */
export interface SetbackDistanceCase {
  /** 갈리는 조건의 이름(예: '설치함'). 경우가 하나뿐이면 null */
  label: string | null
  /**
   * 띄어야 할 거리(m, 10진 문자열). 처마선과 외벽선의 거리를 따로 정했으면 큰 값이다.
   * 조례가 거리를 정하지 않은 경우는 '0', 거리를 직접 적지 않고 다른 법령을 따르게 했으면 null
   */
  meters: string | null
  /** 거리 문구(예: '처마선까지 0.5m 이상, 외벽선까지 1m 이상'). 거리가 없으면 null */
  text: string | null
}

/** 경계선 하나에서 띄어야 할 거리. 직접판단이면 cases가 여럿이고, 거리를 전혀 모르면 비어 있다. */
export interface SetbackBoundaryDistance {
  boundary: SetbackBoundary
  applicability: ReviewObligation
  cases: SetbackDistanceCase[]
}

/** 대지 안의 공지 검토 결과. 문장으로 된 결과에 건물 배치에 쓸 거리를 더한다. */
export interface SetbackReview extends ReviewItem {
  /** 건축선, 인접 대지경계선 순서다 */
  distances: SetbackBoundaryDistance[]
}
