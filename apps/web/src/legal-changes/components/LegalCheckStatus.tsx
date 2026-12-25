import type {LegalChanges} from '@archi/types'
import {
  legalCheckWarnings,
  toSeoulDateTime,
} from '@/legal-changes/legalCheckStatus'
import ArchiAlert from '@/components/ArchiAlert'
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
        <ArchiAlert
          type={failures.length ? 'error' : 'warning'}
          title={
            failures.length ? '일부 법령·조례 조회 실패' : '법령 개정 확인 필요'
          }
          description={
            <div className='flex flex-col gap-2'>
              {warnings.map((warning) => (
                <p className='m-0' key={warning}>
                  {warning}
                </p>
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
          }
        />
      )}
    </section>
  )
}
export default LegalCheckStatus
