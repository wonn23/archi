import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
  LoadingOutlined,
  MinusCircleOutlined,
} from '@ant-design/icons'
import {type ReviewStatus, statusTone} from '@/review/reviewStatus'

const icons = {
  neutral: MinusCircleOutlined,
  info: InfoCircleOutlined,
  warning: ExclamationCircleOutlined,
  success: CheckCircleOutlined,
  error: CloseCircleOutlined,
}

const ReviewStatusChip = ({status}: {status: ReviewStatus}) => {
  const tone = statusTone[status]
  const Icon = status === '조회 중' ? LoadingOutlined : icons[tone]
  return (
    <span
      className='review-chip inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2 py-0.5'
      data-tone={tone}
    >
      <Icon aria-hidden='true' />
      {status}
    </span>
  )
}

export default ReviewStatusChip
