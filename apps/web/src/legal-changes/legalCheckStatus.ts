import type {LegalChange, LegalChanges} from '@archi/types'

// 매일 한 번 확인하므로, 하루에 확인이 늦어질 수 있는 여유 2시간을 더했다
const STALE_MS = 26 * 60 * 60 * 1000

/** 근거가 연결되지 않은 규칙도 재확인 대상에 포함한다. */
export const needsRuleReview = ({rules, unlinkedRuleCount}: LegalChange) =>
  rules.length > 0 || unlinkedRuleCount > 0

/** 한국 시간 일시. 예: 2026. 12. 24. 04:01 */
export const toSeoulDateTime = (iso: string): string =>
  new Date(iso).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })

/** 개정 확인이 제때 끝나지 않아 목록을 믿을 수 없으면 그 사유. 문제가 없으면 빈 배열 */
export const legalCheckWarnings = (
  {
    lastCheck,
    lastFinishedAt,
    slackFailure,
  }: Pick<LegalChanges, 'lastCheck' | 'lastFinishedAt' | 'slackFailure'>,
  now: number,
): string[] => {
  if (!lastCheck) {
    return [
      '아직 법령 개정을 확인한 적이 없습니다. 개정이 없다는 뜻이 아닙니다.',
    ]
  }
  const {finishedAt, failures} = lastCheck
  return [
    ...(!lastFinishedAt || now - Date.parse(lastFinishedAt) > STALE_MS
      ? ['26시간 넘게 확인을 마치지 못했습니다. 그 뒤의 개정은 빠져 있습니다.']
      : []),
    ...(finishedAt ? [] : ['마지막 확인이 중간에 멈췄습니다.']),
    ...(failures.length > 0
      ? [`확인하지 못한 법령·조례가 ${failures.length}건 있습니다.`]
      : []),
    // 슬랙이 끊겼다는 사실은 슬랙으로 알 수 없어 화면에 보여 준다
    ...(slackFailure
      ? [`마지막 슬랙 알림을 보내지 못했습니다. ${slackFailure}`]
      : []),
  ]
}
