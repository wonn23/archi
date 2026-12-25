import type {ReactNode} from 'react'
import type {ReviewStatus} from '@/review/reviewStatus'
import ReviewStatusChip from './ReviewStatusChip'

export interface ReviewIndicator {
  title: string
  headline?: string | null
  status: ReviewStatus
}

export type ReviewEntry = {
  children: ReactNode
  key: string
  title: string
  /** 한 행에서 여러 기준을 대조할 때는 검색어별로 법규 검색을 제공한다. */
  searchKeyword?: string | string[]
} & ({indicators: ReviewIndicator[]} | ReviewIndicator)

const ReviewItemLabel = ({entry}: {entry: ReviewEntry}) => {
  const {key} = entry
  if ('indicators' in entry) {
    return (
      <span id={`review-${key}`} className='grid min-w-0 gap-y-2'>
        {entry.indicators.map(({title, headline, status}) => (
          <span
            key={title}
            className='review-label review-indicator grid min-w-0 items-center gap-x-3 gap-y-1'
          >
            <span className='strong'>{title}</span>
            <span className='secondary'>{headline || '—'}</span>
            <ReviewStatusChip status={status} />
          </span>
        ))}
      </span>
    )
  }
  const {title, headline, status} = entry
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
