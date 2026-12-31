import styles from './RegulationLimits.module.css'
import {metricGridClass} from '@/components/metricGrid'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {
  type LimitView,
  measured,
  planRateText,
} from '@/regulation-limits/limitPresentation'

const summaryRate = ({weightedRate, headline}: LimitView) => {
  if (weightedRate === undefined) return headline
  return weightedRate === null ? '한도 확인 필요' : measured(weightedRate, '%')
}

const LimitSummary = ({
  metrics,
  parkingValue,
  parkingNote,
}: {
  metrics: LimitView[]
  parkingValue: string
  parkingNote: string
}) => {
  const gridClass = metricGridClass([
    ...metrics.map((item) => (item.zoneRates ? '' : summaryRate(item))),
    parkingValue,
  ])
  return (
    <dl
      aria-live='polite'
      className={`${gridClass} ${styles.limitSummary} surface m-0 grid gap-3 p-3 min-[841px]:p-4 min-[1021px]:p-6`}
    >
      {metrics.map((item) => {
        const {title, status, rate, weightedRate, zoneRates, planRate} = item
        const weighted = weightedRate !== undefined
        const maximum = weighted ? item.weightedMaximum : item.maximum
        const label = weighted
          ? '가중평균 상한'
          : zoneRates
            ? '용도지역별 상한'
            : '일반 상한'
        const value = summaryRate(item)
        const prominent = rate != null || weightedRate != null || value === '—'
        return (
          <div key={title} className='min-w-0'>
            <dt className='secondary'>
              {title} {label}
            </dt>
            {zoneRates ? (
              zoneRates.map(({name, rate, maximum}) => (
                <dd
                  key={name}
                  className='mx-0 my-1 flex flex-wrap items-baseline justify-between gap-x-2'
                >
                  <span>{name}</span>
                  {rate == null ? (
                    <span className='secondary'>확인 필요</span>
                  ) : (
                    <span className='ms-auto text-right'>
                      <strong className={styles.limitNumber}>
                        {measured(rate, '%')}
                      </strong>
                      {maximum != null && (
                        <span className='caption secondary block'>
                          {measured(maximum, '㎡')}
                        </span>
                      )}
                    </span>
                  )}
                </dd>
              ))
            ) : (
              <dd
                className={`${prominent ? 'metric-value' : 'strong'} mx-0 my-1`}
              >
                {value}
              </dd>
            )}
            {!zoneRates &&
              maximum != null &&
              (weighted ? weightedRate : rate) != null && (
                <dd className='caption secondary m-0'>
                  {measured(maximum, '㎡')}
                </dd>
              )}
            {(weighted || zoneRates) && (
              <dd className='caption secondary m-0'>참고</dd>
            )}
            {planRate != null && !zoneRates && (
              <dd className='secondary mx-0 mt-1'>계획 {planRateText(item)}</dd>
            )}
            <dd className='mx-0 mt-2'>
              <ReviewStatusChip status={status} />
            </dd>
          </div>
        )
      })}
      <div className='min-w-0'>
        <dt className='secondary'>부설주차장</dt>
        <dd className='metric-value mx-0 my-1'>{parkingValue}</dd>
        <dd className='caption secondary m-0'>{parkingNote}</dd>
      </div>
    </dl>
  )
}

export default LimitSummary
