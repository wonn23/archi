import styles from './RegulationLimits.module.css'
import type {ReviewStatus} from '@/review/reviewStatus'
import {statusTone} from '@/review/reviewStatus'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'

/** 수치 차이와 판정을 구분해 보류된 초과량을 부적합으로 읽지 않게 한다. */
const AreaDifference = ({
  text,
  status,
  name,
  showStatus = false,
}: {
  text: string
  status: ReviewStatus
  name?: string
  showStatus?: boolean
}) => {
  const tone = statusTone[status]
  return (
    <div
      className='area-difference flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1'
      data-tone={tone}
    >
      {name && <span className='caption secondary w-full'>{name}</span>}
      <strong className={styles.areaDifferenceValue}>
        {tone === 'warning' && <span className='caption mr-1'>참고</span>}
        {text}
      </strong>
      {showStatus && <ReviewStatusChip status={status} />}
    </div>
  )
}

export default AreaDifference
