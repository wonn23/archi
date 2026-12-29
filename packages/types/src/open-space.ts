import type {ReviewItem} from './review-item.ts'

/** 공개공지 검토 요청. 면적은 10진 문자열로 받는다. 응답은 OpenSpaceReview다. */
export interface OpenSpaceReviewQuery {
  pnu: string
  /** 건축물 용도(예: '공공업무시설', '판매시설') */
  buildingUse: string
  /** 연면적(㎡). 주차장 면적을 포함한다 */
  grossFloorArea: string
  /** 지상 층수. 조례가 층수로 대상을 정한 경우(예: 16층 이상)를 가릴 때 쓴다 */
  groundFloors?: string
  /** 대지면적(㎡). 없으면 토지대장 면적 */
  siteArea?: string
  /** 법규 기준일(YYYY-MM-DD). 없으면 오늘(한국 시간) */
  referenceDate?: string
}

/** 설치 대상일 때의 최소 면적 하나 */
export interface OpenSpaceAreaCase {
  /** 갈리는 용도나 조건의 이름. 경우가 하나뿐이면 null */
  label: string | null
  /** 최소 면적(㎡). 소수점 셋째 자리에서 올린다. 계산하지 못했으면 null */
  minimumAreaSqm: string | null
}

/** 공개공지 검토 결과. 문장으로 된 결과에 최소 면적의 숫자를 더한다. */
export interface OpenSpaceReview extends ReviewItem {
  /** 설치 대상이 아니면 빈 배열. 직접판단·확인필요이면 대상으로 확인됐을 때의 면적이다 */
  minimumAreas: OpenSpaceAreaCase[]
}
