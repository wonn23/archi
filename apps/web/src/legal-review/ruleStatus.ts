import {legalDbEnabled} from '@/lib/legalDb'
import type {LegalReviewRequest, LegalRuleStatus} from '@archi/types'

export const ruleStatusEnabled = legalDbEnabled

// 검수 대기 전용 화면이다. 승인·비교가 섞인 응답이나 다른 세대의 근거는 표시하지 않는다.
export const checkedStatus = (
  data: LegalRuleStatus,
  input: LegalReviewRequest,
  generation?: number,
  version?: string,
) => {
  const {jurisdiction, zones, asOf} = input
  const {
    status,
    approved,
    automaticComparison,
    comparison,
    candidates,
    changes,
    generationId,
    catalog,
    checkedAt,
    reasons,
    nextCheck,
  } = data
  const name = zones?.[0]?.trim().normalize('NFC')
  const zone =
    name === 'A'
      ? '제1종일반주거지역'
      : name === 'B'
        ? '제2종일반주거지역'
        : name
  if (
    status !== '보류' ||
    approved !== false ||
    automaticComparison !== false ||
    comparison !== null ||
    !catalog ||
    !checkedAt ||
    !Array.isArray(reasons) ||
    !reasons.every((r) => typeof r === 'string') ||
    !nextCheck ||
    !Array.isArray(candidates) ||
    !Array.isArray(changes) ||
    (generationId === null
      ? candidates.length + changes.length !== 0
      : !Number.isInteger(generationId) ||
        generationId !== generation ||
        catalog !== version) ||
    candidates.some(
      (c) =>
        !c ||
        c.status !== '검수대기' ||
        !asOf ||
        jurisdiction !== '5670000' ||
        zones?.length !== 1 ||
        !zone ||
        c.zone !== zone ||
        !['건폐율', '용적률'].includes(c.metric) ||
        !Array.isArray(c.grounds) ||
        !c.grounds.length ||
        c.grounds.some((g) => !g?.digest || !g.path || !g.title),
    ) ||
    changes.some(
      (c) =>
        !c ||
        !['시행예정', '재검수', '시점미정'].includes(c.phase) ||
        !c.serial ||
        !c.previousSerial,
    )
  )
    throw new Error(
      '검수 자료의 상태나 버전이 일치하지 않습니다. 다시 조회해 주세요.',
    )
  return data
}
