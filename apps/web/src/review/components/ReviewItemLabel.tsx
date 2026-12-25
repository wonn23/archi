import type {ReactNode} from 'react'
import type {ReviewStatus} from '@/review/reviewStatus'
import ReviewStatusChip from './ReviewStatusChip'

export interface ReviewEntry {
  key: string
  title: string
  /** 항목명이 법령 본문에서 쓰이는 표현과 다를 때 사용할 검색어 */
  searchKeyword?: string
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
