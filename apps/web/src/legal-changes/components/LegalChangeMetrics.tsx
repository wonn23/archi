import type {LegalChanges} from '@archi/types'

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
      '재확인 규칙',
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
}: LegalChangeMetricsProps) => (
  <dl
    aria-label='법령 개정 현황'
    aria-busy={busy}
    className={`admin-metrics m-0 grid grid-cols-3 ${className}`}
  >
    {metrics(data).map(([label, value]) => (
      <div
        key={label}
        className='flex min-w-0 flex-col justify-between gap-2 px-2 min-[601px]:px-5'
      >
        <dt className='secondary'>{label}</dt>
        <dd className='metric-value m-0'>{value}</dd>
      </div>
    ))}
  </dl>
)
export default LegalChangeMetrics
