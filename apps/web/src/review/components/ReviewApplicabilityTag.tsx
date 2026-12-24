import type {ReviewApplicability} from '@archi/types'
import {Tag} from 'antd'
import type {FunctionComponent} from 'react'

/** 초록은 설계값이 기준을 지킨다는 '적합'에만 쓰려고 비워 둔다. */
const COLORS: Record<ReviewApplicability, string> = {
  해당: 'blue',
  해당없음: 'default',
  직접판단: 'purple',
  확인필요: 'orange',
}

/** 검토 항목의 적용 여부. */
const ReviewApplicabilityTag: FunctionComponent<{
  applicability: ReviewApplicability
}> = ({applicability}) => (
  <Tag color={COLORS[applicability]} className='m-0'>
    {applicability}
  </Tag>
)

export default ReviewApplicabilityTag
