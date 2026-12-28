import {governs} from '@/rule/regulation-limits/utils/rules'

/**
 * 시행 전부터 현행으로 보고 판정에 쓰는 조례. 법제처가 다음 시행본을 이미 공포했고, 대지 안의 공지 조문과 별표가
 * 지금 시행 중인 조례와 같다는 것을 원문으로 확인한 곳만 넣는다. 시행일이 지나면 목록에 있어도 결과가 같다.
 */
const EARLY_ORDINANCES = [
  {jurisdiction: '경상북도 영덕군', effectiveFrom: '2027-01-01'},
  {jurisdiction: '전남광주통합특별시 영암군', effectiveFrom: '2027-01-01'},
]

/** 관할 조례를 고를 때 쓰는 날짜. 먼저 쓰기로 한 조례가 없으면 기준일 그대로다. */
export const ordinanceDate = (
  address: string | null,
  referenceDate: string,
): string => {
  const early = EARLY_ORDINANCES.find(
    ({jurisdiction}) => address !== null && governs(jurisdiction, address),
  )
  return early && early.effectiveFrom > referenceDate
    ? early.effectiveFrom
    : referenceDate
}
