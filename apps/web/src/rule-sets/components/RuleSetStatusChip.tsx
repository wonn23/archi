import {CheckCircleOutlined, ExclamationCircleOutlined} from '@ant-design/icons'
import type {RuleSetReviewStatus, IndividualReviewStatus} from '@archi/types'

import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
const RuleSetStatusChip = ({
  status,
}: {
  status: RuleSetReviewStatus | IndividualReviewStatus
}) => {
  const isChecked = status === '확인'
  const Icon = isChecked ? CheckCircleOutlined : ExclamationCircleOutlined
  return (
    <span
      className='review-chip inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5'
      data-tone={isChecked ? 'complete' : 'warning'}
    >
      <Icon aria-hidden='true' />
      {ruleSetLabel(status)}
    </span>
  )
}

export default RuleSetStatusChip
