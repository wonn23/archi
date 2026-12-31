import styles from './Massing.module.css'
import type {
  OpenSpaceReview,
  ParkingRequirement,
  ReviewItem,
} from '@archi/types'
import {Button} from 'antd'
import type {Dials, Massing} from '@/massing/dials'
import {areaText, metersText, percentText} from '@/massing/format'
import {
  type ConfirmedLimit,
  type ConfirmedLimits,
  originText,
} from '@/massing/massingLimits'
import {spacesText} from '@/parking-requirements/parkingFormat'
import {toParkingReviewItem} from '@/parking-requirements/parkingReviewItem'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {applicabilityStatus, type ReviewStatus} from '@/review/reviewStatus'

/** 다이얼을 놓은 뒤에 다시 조회하는 검토 하나 */
export interface SiteReview<T> {
  data?: T
  /** 결과가 없을 때의 상태 */
  waiting: ReviewStatus
  onRetry: () => void
}

interface ScaleReviewProps {
  massing: Massing
  dials: Dials
  limits: ConfirmedLimits
  isUpdating: boolean
  buildingUse: SiteReview<ReviewItem>
  openSpace: SiteReview<OpenSpaceReview>
  parking: SiteReview<ParkingRequirement>
}

interface Row {
  title: string
  value: string
  note: string
  status: ReviewStatus
  onRetry?: () => void
}

/** 다이얼은 상한에서 멈추므로, 상한을 믿을 수 있는지에 따라 상태를 나눈다. */
const limitStatusOf = (limit: ConfirmedLimit | null): ReviewStatus =>
  limit?.origin === '확정' ? '일반 상한 기준 충족' : '확인 필요'

const limitNote = (limit: ConfirmedLimit | null, unit: string): string =>
  limit
    ? `${limit.value.toLocaleString('ko-KR')}${unit} 이하 · ${originText[limit.origin]} · ${limit.source}`
    : '상한을 확인하지 못했습니다.'

const openSpaceNote = ({minimumAreas, conclusions}: OpenSpaceReview) =>
  minimumAreas
    .flatMap(({label, minimumAreaSqm}) =>
      minimumAreaSqm === null
        ? []
        : [
            `${label ? `${label} ` : ''}${areaText(Number(minimumAreaSqm))} 이상`,
          ],
    )
    .join(', ') ||
  (conclusions[0] ?? '')

const ScaleReview = ({
  massing,
  dials,
  limits,
  isUpdating,
  buildingUse,
  openSpace,
  parking,
}: ScaleReviewProps) => {
  const spaces = parking.data
  const parkingItem = spaces && toParkingReviewItem(spaces)
  const retry = <T,>({waiting, data, onRetry}: SiteReview<T>) =>
    waiting === '조회 실패' && !data ? onRetry : undefined
  const rows: Row[] = [
    {
      title: '건폐율',
      value: percentText(massing.coverage),
      note: limitNote(limits.coverage, '%'),
      status: limitStatusOf(limits.coverage),
    },
    {
      title: '용적률',
      value: percentText(massing.far),
      note: limitNote(limits.far, '%'),
      status: limitStatusOf(limits.far),
    },
    {
      title: '층수',
      value: `${dials.floors}층`,
      note: limitNote(limits.floors, '층'),
      status: '확인 필요',
    },
    {
      title: '높이',
      value: metersText(massing.height),
      note: limitNote(limits.height, 'm'),
      status: '확인 필요',
    },
    {
      title: '건물 용도',
      value: limits.buildingUse || '—',
      note:
        buildingUse.data?.headline ?? buildingUse.data?.conclusions[0] ?? '',
      status: buildingUse.data
        ? applicabilityStatus[buildingUse.data.applicability]
        : buildingUse.waiting,
      onRetry: retry(buildingUse),
    },
    {
      title: '공개공지',
      value: openSpace.data?.headline ?? '—',
      note:
        openSpace.data && !openSpace.data.headline
          ? openSpaceNote(openSpace.data)
          : '',
      status: openSpace.data
        ? applicabilityStatus[openSpace.data.applicability]
        : openSpace.waiting,
      onRetry: retry(openSpace),
    },
    {
      title: '부설주차장',
      value: spaces ? spacesText(spaces.minSpaces) : '—',
      note: parkingItem?.calculation ?? parkingItem?.reasons[0] ?? '',
      status: parkingItem
        ? applicabilityStatus[parkingItem.applicability]
        : parking.waiting,
      onRetry: retry(parking),
    },
  ]
  return (
    <section
      aria-labelledby='scale-review-title'
      className='surface review-list min-w-0 p-3 min-[1021px]:p-6'
    >
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 id='scale-review-title' className='section-title strong m-0'>
          규모 검토
        </h3>
        <span role='status' className='secondary'>
          {isUpdating ? '다시 계산 중' : ''}
        </span>
      </div>
      <ul className='m-0 mt-2 list-none p-0'>
        {rows.map(({title, value, note, status, onRetry}) => (
          <li
            key={title}
            className={`separated ${styles.massingRow} grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 py-3`}
          >
            <span className='flex flex-wrap gap-x-3'>
              <span className='strong'>{title}</span>
              <span>{value}</span>
            </span>
            <ReviewStatusChip status={status} />
            {(note || onRetry) && (
              <span className='caption secondary col-span-2'>
                {note}
                {onRetry && (
                  <Button size='small' onClick={onRetry}>
                    {title} 다시 조회
                  </Button>
                )}
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ScaleReview
