import styles from '@/admin/Admin.module.css'
import type {LegalChanges} from '@archi/types'
import {metricGridClass} from '@/components/metricGrid'

const count = (value: number) => value.toLocaleString('ko-KR')

const metrics = (data?: LegalChanges) => {
  const {lastCheck, changes = [], reviewRuleCount} = data ?? {}
  const checked = lastCheck?.checkedCount
  // 확인 전 빈 목록은 개정이 없다는 의미가 아니다.
  const history = lastCheck || changes.length > 0
  return [
    ['확인한 법령·조례', checked == null ? '—' : `${count(checked)}개`],
    ['개정 문서', history ? `${count(changes.length)}건` : '—'],
    [
      '재확인 규칙 묶음',
      history && reviewRuleCount != null ? `${count(reviewRuleCount)}개` : '—',
    ],
  ]
}

interface LegalChangeMetricsProps {
  data?: LegalChanges
  busy?: boolean
  className?: string
}

const LegalChangeMetrics = ({
  data,
  busy,
  className = '',
}: LegalChangeMetricsProps) => {
  const entries = metrics(data)
  const gridClass = metricGridClass(entries.map(([, value]) => value))
  return (
    <dl
      aria-label='법령 개정 현황'
      aria-busy={busy}
      className={`${styles.adminMetrics} ${gridClass} m-0 grid grid-cols-3 ${className}`}
    >
      {entries.map(([label, value]) => (
        <div
          key={label}
          className='flex min-w-0 flex-col justify-between gap-2 px-1 min-[361px]:px-2 min-[601px]:px-5'
        >
          <dt className='secondary'>{label}</dt>
          <dd className='metric-value m-0'>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
export default LegalChangeMetrics
