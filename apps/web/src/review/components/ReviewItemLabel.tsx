import type {ReviewItem} from '@archi/types'
import {Tag} from 'antd'
import type {FunctionComponent} from 'react'

interface ReviewItemLabelProps extends Pick<ReviewItem, 'category' | 'title'> {
  /** 핵심 값. 조회 전이거나 값이 없으면 비운다. */
  headline?: string | null
}

/** 검토 항목의 접힌 줄: 분류, 항목명, 핵심 값. 적용 여부는 줄 오른쪽에 ReviewApplicabilityTag로 붙인다. */
const ReviewItemLabel: FunctionComponent<ReviewItemLabelProps> = ({
  category,
  title,
  headline,
}) => (
  <div className='flex flex-wrap items-center gap-2'>
    <Tag className='m-0'>{category}</Tag>
    <span>{title}</span>
    {headline && <span className='font-semibold'>{headline}</span>}
  </div>
)

export default ReviewItemLabel
