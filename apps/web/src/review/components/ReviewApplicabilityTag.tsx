import type {ReviewApplicability} from '@archi/types'
import {applicabilityStatus} from '@/review/reviewStatus'
import ReviewStatusChip from './ReviewStatusChip'

const ReviewApplicabilityTag = ({
  applicability,
}: {
  applicability: ReviewApplicability
}) => <ReviewStatusChip status={applicabilityStatus[applicability]} />

export default ReviewApplicabilityTag
