import type {NorthSunlightVerdict} from '@archi/types'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {verdictStatus} from '@/review/reviewStatus'

const NorthSunlightVerdictTag = ({
  verdict,
}: {
  verdict: NorthSunlightVerdict
}) => <ReviewStatusChip status={verdictStatus[verdict]} />

export default NorthSunlightVerdictTag
