import type {
  LegalReviewRequest,
  LegalRuleStatus,
  RuleChange,
  RuleCandidate,
} from '@archi/types'

export const phase = (
  effective: string,
  asOf: string | null,
  event?: string | null,
): RuleChange['phase'] => {
  if (!asOf) return '시점미정'
  return effective > asOf && (!event || event < effective)
    ? '시행예정'
    : '재검수'
}

export const reasonsFor = (
  input: LegalReviewRequest,
  candidates: RuleCandidate[],
) => {
  const {asOf, eventDate, jurisdiction, zones, siteM2, buildingM2, farAreaM2} =
    input
  const messages = [
    '건축사 실검수와 규칙 버전별 승인이 없습니다.',
    '근거의 개별 효력·예외와 첨부 원본을 확인해야 합니다.',
  ]
  if (jurisdiction !== '5670000')
    messages.push('지원 관할이 아니거나 관할이 미정입니다.')
  if (zones?.length !== 1) messages.push('단일 용도지역을 확인해야 합니다.')
  if (!asOf || !eventDate)
    messages.push('기준일과 신청 등 기준 사건일을 확인해 주세요.')
  if (!siteM2 || buildingM2 == null || farAreaM2 == null)
    messages.push(
      '양수인 법정 대지면적, 건축면적, 용적률 산정 연면적을 확인해 주세요.',
    )
  if (
    candidates.length !== 2 ||
    new Set(candidates.map((c) => c.metric)).size !== 2
  )
    messages.push('유일한 일반 상한 근거를 확인할 수 없습니다.')
  if (candidates.some((c) => c.condition))
    messages.push('별표의 행별 단서와 적용 조건을 확인해 주세요.')
  if (candidates.some((c) => c.condition === '성장관리계획구역'))
    messages.push(
      '성장관리계획의 개별 결정과 해당 구역을 확인하지 못해 완화 적용을 보류합니다.',
    )
  return messages
}
export const withheld = (reason: string): LegalRuleStatus => ({
  status: '보류',
  approved: false,
  automaticComparison: false,
  comparison: null,
  checkedAt: new Date().toISOString(),
  generationId: null,
  catalog: 'N01-v1',
  reasons: [reason],
  nextCheck: '직접 검색으로 원문을 확인하고 최신 상태를 다시 조회해 주세요.',
  candidates: [],
  changes: [],
})
