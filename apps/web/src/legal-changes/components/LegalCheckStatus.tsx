import {
  legalCheckWarnings,
  toSeoulDateTime,
} from '@/legal-changes/legalCheckStatus'
import type {LegalChanges} from '@archi/types'
import {Alert} from 'antd'
import type {FunctionComponent} from 'react'

interface LegalCheckStatusProps {
  legalChanges: LegalChanges
  /** 목록을 받은 시각. 확인이 늦어졌는지 이 시각으로 본다 */
  now: number
}

/** 마지막 확인 일시. 확인이 늦었거나 실패한 것이 있으면 눈에 띄게 보여 준다. */
const LegalCheckStatus: FunctionComponent<LegalCheckStatusProps> = ({
  legalChanges,
  now,
}) => {
  const {lastCheck, lastFinishedAt} = legalChanges
  const warnings = legalCheckWarnings(legalChanges, now)
  const title = lastFinishedAt
    ? `마지막 확인 ${toSeoulDateTime(lastFinishedAt)}`
    : '마지막 확인 없음'
  return (
    <Alert
      type={warnings.length > 0 ? 'error' : 'info'}
      showIcon
      title={
        lastCheck ? `${title} · 법령·조례 ${lastCheck.checkedCount}개` : title
      }
      description={
        warnings.length > 0 && (
          <div className='flex flex-col gap-1'>
            {warnings.map((warning) => (
              <div key={warning}>{warning}</div>
            ))}
            <ul className='list-disc pl-5'>
              {lastCheck?.failures.map(({target, reason}) => (
                <li key={target}>
                  {target} <span className='text-gray-500'>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      }
    />
  )
}

export default LegalCheckStatus
