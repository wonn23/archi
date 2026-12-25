import type {ReactNode} from 'react'
import type {ReviewStatus} from '@/review/reviewStatus'
import ReviewStatusChip from './ReviewStatusChip'

export interface ReviewEntry {
  key: string
  title: string
  /** 한 행에서 여러 기준을 대조할 때는 검색어별로 법규 검색을 제공한다. */
  searchKeyword?: string | string[]
  headline?: string | null
  status: ReviewStatus
  children: ReactNode
}

const ReviewItemLabel = ({entry}: {entry: ReviewEntry}) => {
  const {key, title, headline, status} = entry
  return (
    <span
      id={`review-${key}`}
      className='review-label grid min-w-0 items-center gap-x-3 gap-y-1'
    >
      <span className='strong'>{title}</span>
      <span className='secondary'>
        {status === '조회 실패' ? '—' : headline || '—'}
      </span>
      <ReviewStatusChip status={status} />
    </span>
  )
}
export default ReviewItemLabel
