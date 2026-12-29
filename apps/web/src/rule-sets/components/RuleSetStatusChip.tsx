import {CheckCircleOutlined, ExclamationCircleOutlined} from '@ant-design/icons'
import type {RuleSetReviewStatus} from '@archi/types'

const RuleSetStatusChip = ({status}: {status: RuleSetReviewStatus}) => {
  const isChecked = status === '확인'
  const Icon = isChecked ? CheckCircleOutlined : ExclamationCircleOutlined
  return (
    <span
      className='review-chip inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5'
      data-tone={isChecked ? 'complete' : 'warning'}
    >
      <Icon aria-hidden='true' />
      {status}
    </span>
  )
}

export default RuleSetStatusChip
