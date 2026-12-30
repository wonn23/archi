import type {
  IndividualReviewStatus,
  RuleRow,
  RuleSetSummary,
  LegalChangeRuleType,
} from '@archi/types'

export const reviewLabels: Record<IndividualReviewStatus, string> = {
  초안: '초안',
  확인: '확인',
  수정필요: '수정 필요',
  판단보류: '판단 보류',
  재검토필요: '재검토 필요',
  폐기: '폐기',
}

export const compareFields: Record<LegalChangeRuleType, string> = {
  건폐율용적률: '용도지역, 상한과 비교 연산자, 예외·완화 조건',
  높이제한: '적용 대상, 높이와 거리, 기준점, 산정식과 예외',
  부설주차장: '시설 용도, 산정·제외 면적, 설치 단위, 반올림과 면제',
  대지안의공지: '경계 종류, 건축물 용도, 규모 구간과 거리',
  공개공지: '적용 용도와 규모, 대상 면적, 설치 비율과 완화 요건',
  건물용도: '허용·제한·금지, 용도 분류, 제외 대상, 위임 조례와 별표',
}

export const progressText = ({reviewCounts, ruleCount}: RuleSetSummary) => {
  if (!reviewCounts) return '개별 집계 없음'
  const {확인, 폐기} = reviewCounts
  const total = ruleCount - 폐기
  if (!total) return '검토 대상 없음'
  return `확인 ${확인}/${total}건 (${((확인 * 100) / total).toFixed(1)}%) · 미결 ${total - 확인}건`
}

export const isPendingReview = ({review}: RuleRow) =>
  review?.status === '초안' || review?.status === '재검토필요'

export const normalizeText = (value: string) =>
  value.replace(/\s|(?<=\d),(?=\d{3})/g, '').replace(/퍼센트|％/g, '%')
export const numericCandidates = (text: string) =>
  text.match(
    /\d[\d,]*(?:\.\d+)?\s*(?:퍼센트|[%％㎡]|m²|m2|미터|제곱미터|m|대|층)(?:\s*(?:이상|이하|초과|미만))?/g,
  ) ?? []

export const reviewMatches = (row: RuleRow, search: string, status: string) => {
  const {
    id,
    review,
    category,
    zones,
    excludedZones,
    uses,
    excludedUses,
    sourceArticle,
    conditions,
    values,
  } = row
  const mismatch =
    status === '미검토'
      ? !isPendingReview(row)
      : status && review?.status !== status
  if (mismatch) return false
  return normalizeText(
    [
      id,
      review?.reason,
      category,
      ...zones,
      ...excludedZones,
      ...uses,
      ...excludedUses,
      sourceArticle,
      ...conditions,
      ...values,
    ].join(' '),
  ).includes(normalizeText(search))
}

const resumeKey = (reviewer: string) => 'rule-review:' + reviewer
export const savedPosition = (reviewer: string, id = '') => {
  try {
    return localStorage.getItem(resumeKey(reviewer) + ':' + id)
  } catch {
    return null
  }
}
export const rememberPosition = (reviewer: string, row: RuleRow) => {
  const {ruleSetId, id, review} = row
  if (!reviewer || !review) return
  try {
    localStorage.setItem(resumeKey(reviewer) + ':', ruleSetId)
    localStorage.setItem(
      resumeKey(reviewer) + ':' + ruleSetId,
      id + ':' + review.version,
    )
  } catch {
    /* 저장 공간이 차도 검수는 계속한다. */
  }
}
