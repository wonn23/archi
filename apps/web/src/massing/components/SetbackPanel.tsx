import type {SetbackBoundary, SetbackReview} from '@archi/types'
import {Button, Checkbox, Select} from 'antd'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {applicabilityStatus, type ReviewStatus} from '@/review/reviewStatus'
import {metersText} from '@/massing/format'
import type {Side} from '@/massing/parcel'
import {
  type BoundaryChoice,
  resolveDistance,
  type SetbackChoices,
} from '@/massing/setbackDistance'
import CommitNumberInput from './CommitNumberInput'

interface SetbackPanelProps {
  review?: SetbackReview
  /** 결과가 없을 때의 상태(입력 필요, 조회 중, 조회 실패) */
  waiting: ReviewStatus
  isUpdating: boolean
  choices: SetbackChoices
  onChoose: (boundary: SetbackBoundary, choice: BoundaryChoice) => void
  onRetry: () => void
  sides: Side[]
  roadSides: ReadonlySet<number>
  onToggleSide: (id: number) => void
  onPoint: (id: number | null) => void
}

const NAMES: Record<SetbackBoundary, string> = {
  건축선: '건축선(도로 쪽)',
  인접대지경계선: '인접 대지경계선',
}

const SetbackPanel = ({
  review,
  waiting,
  isUpdating,
  choices,
  onChoose,
  onRetry,
  sides,
  roadSides,
  onToggleSide,
  onPoint,
}: SetbackPanelProps) => {
  const boundaries: SetbackBoundary[] = ['건축선', '인접대지경계선']
  return (
    <section
      aria-labelledby='setback-title'
      className='surface min-w-0 p-3 min-[1021px]:p-6'
    >
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h3 id='setback-title' className='section-title strong m-0'>
          대지 안의 공지
        </h3>
        <span role='status' className='secondary'>
          {isUpdating ? '다시 계산 중' : ''}
        </span>
      </div>
      <div className='mt-3 grid grid-cols-1 gap-3 min-[481px]:grid-cols-2'>
        {boundaries.map((boundary) => {
          const distance = review?.distances.find(
            (item) => item.boundary === boundary,
          )
          const choice = choices[boundary]
          const {meters, needsInput, selected} = resolveDistance(
            distance,
            choice,
          )
          const cases = distance?.cases ?? []
          const inputId = `setback-${boundary}`
          return (
            <div key={boundary} className='min-w-0'>
              <div className='flex flex-wrap items-center justify-between gap-2'>
                <span className='strong'>{NAMES[boundary]}</span>
                <ReviewStatusChip
                  status={
                    distance
                      ? applicabilityStatus[distance.applicability]
                      : waiting
                  }
                />
              </div>
              {cases.length > 1 && (
                <Select
                  className='focus-field mt-2 w-full'
                  aria-label={`${NAMES[boundary]} 거리의 조건`}
                  value={selected?.label}
                  options={cases.map(({label, meters: size, text}) => ({
                    value: label,
                    label: `${label}: ${text ?? (size === null ? '거리 확인 필요' : '거리 없음')}`,
                  }))}
                  onChange={(label) => onChoose(boundary, {...choice, label})}
                />
              )}
              {needsInput ? (
                <div className='mt-2'>
                  <label htmlFor={inputId} className='secondary mb-1 block'>
                    확인한 거리
                  </label>
                  <CommitNumberInput
                    id={inputId}
                    value={choice.meters}
                    unit='m'
                    optional
                    step={0.5}
                    precision={2}
                    placeholder='비우면 공지 미반영'
                    onCommit={(next) =>
                      onChoose(boundary, {...choice, meters: next})
                    }
                  />
                </div>
              ) : (
                <p className='secondary mt-2 mb-0 break-keep'>
                  {selected?.text ??
                    `${metersText(meters ?? 0)} · 조례가 거리를 정하지 않음`}
                </p>
              )}
            </div>
          )
        })}
      </div>
      {waiting === '조회 실패' && !review && (
        <Button className='mt-3' onClick={onRetry}>
          공지 다시 조회
        </Button>
      )}
      {sides.length > 0 && (
        <fieldset className='m-0 mt-4 min-w-0 border-0 p-0'>
          <legend className='strong mb-1 p-0 text-sm'>도로 쪽 변</legend>
          <p className='secondary mt-0 mb-2 break-keep'>
            {roadSides.size === 0
              ? '고르기 전에는 모든 변에 두 거리 중 큰 값을 적용합니다. 그림에서 변을 누르거나 아래에서 고르세요.'
              : '고른 변에는 건축선 거리를, 나머지 변에는 인접 대지경계선 거리를 적용합니다.'}
          </p>
          <div className='grid max-h-56 grid-cols-1 overflow-y-auto min-[481px]:grid-cols-2'>
            {sides.map(({id, direction, length}) => (
              <span
                key={id}
                className='flex min-h-11 items-center'
                onMouseEnter={() => onPoint(id)}
                onMouseLeave={() => onPoint(null)}
                onFocus={() => onPoint(id)}
                onBlur={() => onPoint(null)}
              >
                <Checkbox
                  checked={roadSides.has(id)}
                  onChange={() => onToggleSide(id)}
                >
                  변 {id + 1} · {direction}쪽 · {metersText(length, 1)}
                </Checkbox>
              </span>
            ))}
          </div>
        </fieldset>
      )}
      <p className='caption secondary mt-3 mb-0 break-keep'>
        건축선이 도로 경계보다 안쪽에 있으면 실제로 띄울 거리가 달라집니다.
      </p>
    </section>
  )
}

export default SetbackPanel
