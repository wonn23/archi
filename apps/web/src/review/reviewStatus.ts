import type {
  NorthSunlightVerdict,
  RegulationComparison,
  ReviewApplicability,
} from '@archi/types'

// 조회나 산출이 끝났다는 사실과 설계값의 적합 판정을 구분한다.
export const statusTone = {
  '조회 대기': 'neutral',
  '조회 중': 'neutral',
  '조회 성공': 'neutral',
  '입력 필요': 'neutral',
  '해당 없음': 'neutral',
  '한도 산출': 'neutral',
  해당: 'info',
  '직접 판단': 'warning',
  '확인 필요': 'warning',
  '검토 필요': 'warning',
  '일부 누락': 'warning',
  적합: 'success',
  '일반 상한 기준 충족': 'success',
  '일반 상한 기준 초과': 'error',
  부적합: 'error',
  '조회 실패': 'error',
} as const

export type ReviewStatus = keyof typeof statusTone

export const applicabilityStatus: Record<ReviewApplicability, ReviewStatus> = {
  해당: '해당',
  해당없음: '해당 없음',
  적합: '적합',
  부적합: '부적합',
  직접판단: '직접 판단',
  확인필요: '확인 필요',
}
export const verdictStatus: Record<NorthSunlightVerdict, ReviewStatus> = {
  COMPLIANT: '적합',
  NON_COMPLIANT: '부적합',
  NEEDS_REVIEW: '검토 필요',
  NOT_APPLICABLE: '해당 없음',
}
export const limitStatus: Record<RegulationComparison['status'], ReviewStatus> =
  {
    한도산출: '한도 산출',
    기준충족: '일반 상한 기준 충족',
    기준초과: '일반 상한 기준 초과',
    직접판단: '직접 판단',
    확인필요: '확인 필요',
    입력필요: '입력 필요',
  }

export const needsAttention = (status: ReviewStatus) =>
  status === '입력 필요' ||
  statusTone[status] === 'warning' ||
  statusTone[status] === 'error'

interface QueryState {
  isError: boolean
  isLoading: boolean
  data: unknown
}

export const queryStatus = (
  query: QueryState,
  missing: string[] = [],
  result: ReviewStatus = '조회 성공',
): ReviewStatus => {
  if (query.isError) return '조회 실패'
  if (missing.length) return '입력 필요'
  if (query.isLoading) return '조회 중'
  if (query.data == null) return '조회 대기'
  return result
}
