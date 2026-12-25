import type {LegalChanges} from '@archi/types'
import {Alert} from 'antd'
import {
  legalCheckWarnings,
  toSeoulDateTime,
} from '@/legal-changes/legalCheckStatus'
import LegalChangeMetrics from './LegalChangeMetrics'

interface LegalCheckStatusProps {
  legalChanges: LegalChanges
  now: number
}

/** 마지막 완료 시점과 최근 실행 결과를 구분한다. 개정 여러 건에 걸친 규칙 수는 서버 집계를 쓴다. */
const LegalCheckStatus = ({legalChanges, now}: LegalCheckStatusProps) => {
  const {lastCheck, lastFinishedAt} = legalChanges
  const warnings = legalCheckWarnings(legalChanges, now)
  const failures = lastCheck?.failures ?? []
  return (
    <section
      aria-labelledby='check-title'
      className='surface rule-evidence flex min-w-0 flex-col gap-4 p-3 min-[841px]:p-4 min-[1021px]:p-6'
    >
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='section-title strong m-0' id='check-title'>
          개정 확인 현황
        </h2>
        <span className='secondary'>
          {lastFinishedAt
            ? `마지막 확인 완료 ${toSeoulDateTime(lastFinishedAt)}`
            : '완료된 확인 이력 없음'}
        </span>
      </div>
      <LegalChangeMetrics data={legalChanges} />
      {warnings.length > 0 && (
        <Alert
          type={failures.length ? 'error' : 'warning'}
          showIcon
          className='max-[841px]:p-3'
          title={warnings[0]}
          description={
            warnings.length > 1 || failures.length ? (
              <div className='flex flex-col gap-1'>
                {warnings.slice(1).map((warning) => (
                  <div key={warning}>{warning}</div>
                ))}
                {failures.length > 0 && (
                  <ul className='m-0 list-disc pl-5'>
                    {failures.map(({target, reason}) => (
                      <li key={target}>
                        {target} <span className='secondary'>{reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : undefined
          }
        />
      )}
    </section>
  )
}
export default LegalCheckStatus
