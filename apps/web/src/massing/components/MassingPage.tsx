import styles from './Massing.module.css'
import {ArrowLeftOutlined, RedoOutlined, UndoOutlined} from '@ant-design/icons'
import type {Address, SetbackBoundary} from '@archi/types'
import {Button, Segmented} from 'antd'
import {isEqual} from 'lodash'
import {type ReactNode, useCallback, useMemo, useState} from 'react'
import {addressText} from '@/address/address'
import {useBuildingUseReviewQuery} from '@/building-use/buildingUseReview.queries'
import ArchiAlert from '@/components/ArchiAlert'
import {
  type DesignValues,
  openSpaceMissing,
  parkingMissing,
  setbackMissing,
  toBuildingUseQuery,
  toOpenSpaceQuery,
  toParkingQuery,
  toSetbackQuery,
} from '@/land/designValues'
import {useDebouncedValue} from '@/lib/useDebouncedValue'
import {findPlacement, toBuilding} from '@/massing/building'
import {
  computeMassing,
  type DialMove,
  FLOOR_HEIGHT_RANGE,
  type MassingSite,
  moveDial,
  screenFloors,
  settle,
  UPPER_RATIO_RANGE,
} from '@/massing/dials'
import {areaText, metersText, percentText} from '@/massing/format'
import {
  type ConfirmedLimit,
  type ConfirmedLimits,
  originText,
  toMassingLimits,
} from '@/massing/massingLimits'
import {buildableShape, mainAngles, toParcelShape} from '@/massing/parcel'
import {useParcelQuery} from '@/massing/parcel.queries'
import {initialDials, toDesignValues} from '@/massing/planDesign'
import type {ViewMode} from '@/massing/projection'
import {
  type BoundaryChoice,
  NO_CHOICE,
  resolveDistance,
  type SetbackChoices,
  sideDistance,
} from '@/massing/setbackDistance'
import {useOpenSpaceReviewQuery} from '@/open-space/openSpaceReview.queries'
import {useParkingRequirementQuery} from '@/parking-requirements/parkingRequirement.queries'
import {queryStatus} from '@/review/reviewStatus'
import {useSetbackReviewQuery} from '@/setback/setbackReview.queries'
import CommitNumberInput from './CommitNumberInput'
import DialControl from './DialControl'
import FloorAreaTable from './FloorAreaTable'
import MassingDrawing from './MassingDrawing'
import ScaleReview, {type SiteReview} from './ScaleReview'
import SetbackPanel from './SetbackPanel'

interface MassingPageProps {
  address: Address
  /** 처음 열 때 가져올 건축계획 입력값 */
  plan: DesignValues
  limits: ConfirmedLimits
  onBack: () => void
  onEditLimits: () => void
  onApply: (values: DesignValues) => void
}

/** 처음 볼 때 가장 긴 변이 화면 가로와 이루는 각. 건물의 두 벽이 함께 보이게 한다. */
const FIRST_VIEW = Math.PI / 6
const ROTATE_STEP = Math.PI / 12

const NOT_REFLECTED = [
  '일조 높이제한: 주거지역에서는 실제로 지을 수 없는 높이가 나올 수 있습니다.',
  '필로티, 발코니, 1층보다 큰 상부층, 지상 주차장의 위치: 1층 바닥면적을 건축면적으로 보고, 지상 주차면적은 용적률 계산에만 씁니다.',
  '공개공지 설치에 따른 용적률·높이 완화와 지구단위계획의 개별 기준',
  '땅의 높낮이, 증축과 같은 대지의 기존 건물, 둘 이상의 용도',
]

const LimitLine = ({
  title,
  limit,
  unit,
}: {
  title: string
  limit: ConfirmedLimit | null
  unit: string
}) => (
  <div className='min-w-0'>
    <dt className='secondary'>{title}</dt>
    <dd className='m-0'>
      <span className='strong'>
        {limit ? `${limit.value.toLocaleString('ko-KR')}${unit}` : '확인 필요'}
      </span>
      {limit && (
        <span className='caption secondary block'>
          {originText[limit.origin]} · {limit.source}
        </span>
      )}
    </dd>
  </div>
)

/** 다이얼마다 끝값이 어디서 왔는지 적는다. */
const endNote = (
  end: string,
  limit: ConfirmedLimit,
  isLinked: boolean,
  linked: string,
): ReactNode =>
  isLinked
    ? `끝값 ${end} · ${linked}`
    : `끝값 ${end} · ${originText[limit.origin]}`

const MassingPage = ({
  address,
  plan: currentPlan,
  limits,
  onBack,
  onEditLimits,
  onApply,
}: MassingPageProps) => {
  const {pnu} = address
  const {siteArea, buildingUse} = limits
  const site = useMemo<MassingSite>(
    () => ({siteArea, limits: toMassingLimits(limits)}),
    [siteArea, limits],
  )
  // 건축계획에 반영한 뒤에도 처음 가져온 값을 안내한다.
  const [plan] = useState(currentPlan)
  const [rawDials, setDials] = useState(() => initialDials(plan, site))
  const [isMoving, setIsMoving] = useState(false)
  // 상한을 고치고 돌아오면 다이얼을 새 범위 안으로 맞춘다.
  const dials = useMemo(() => settle(rawDials, site), [rawDials, site])
  const massing = useMemo(() => computeMassing(dials, site), [dials, site])

  const [mode, setMode] = useState<ViewMode>('3D')
  /** 사용자가 돌린 각도. 돌리기 전에는 null */
  const [turned, setTurned] = useState<number | null>(null)
  const [roadSides, setRoadSides] = useState<ReadonlySet<number>>(new Set())
  const [activeSide, setActiveSide] = useState<number | null>(null)
  const [choices, setChoices] = useState<SetbackChoices>({
    건축선: NO_CHOICE,
    인접대지경계선: NO_CHOICE,
  })
  const [applied, setApplied] = useState<DesignValues | null>(null)

  // 검토는 다이얼을 놓은 뒤에만 조회한다. 공지 검토 한 번에 외부 자료를 여러 번 부르기 때문이다.
  const design = useMemo(
    () => toDesignValues(massing, dials, {siteArea, buildingUse}),
    [massing, dials, siteArea, buildingUse],
  )
  const [released, setReleased] = useState(design)
  if (!isMoving && released !== design) setReleased(design)
  const settled = useDebouncedValue(released, 400)
  const isStale = isMoving || !isEqual(settled, design)
  const setback = useSetbackReviewQuery(toSetbackQuery(pnu, settled), true)
  const openSpace = useOpenSpaceReviewQuery(
    toOpenSpaceQuery(pnu, settled),
    true,
  )
  const parking = useParkingRequirementQuery(toParkingQuery(pnu, settled), true)
  const useReview = useBuildingUseReviewQuery(toBuildingUseQuery(pnu, settled))
  const isPending = (query: {isFetching: boolean}) =>
    isStale || query.isFetching
  const toReview = <T,>(
    query: {
      data: T | undefined
      isError: boolean
      isLoading: boolean
      refetch: () => unknown
    },
    missing: string[],
  ): SiteReview<T> => ({
    data: query.data,
    waiting: queryStatus(query, missing),
    onRetry: () => void query.refetch(),
  })

  const parcelQuery = useParcelQuery(pnu)
  const parcel = useMemo(
    () => (parcelQuery.data ? toParcelShape(parcelQuery.data.geometry) : null),
    [parcelQuery.data],
  )
  const azimuth =
    turned ?? (parcel ? FIRST_VIEW - (mainAngles(parcel, 1)[0] ?? 0) : 0)
  const distanceOf = (boundary: SetbackBoundary) =>
    resolveDistance(
      setback.data?.distances.find((item) => item.boundary === boundary),
      choices[boundary],
    ).meters
  const frontage = distanceOf('건축선')
  const adjacent = distanceOf('인접대지경계선')
  const range = useMemo(
    () =>
      parcel &&
      buildableShape(parcel, (side) =>
        sideDistance(side, roadSides, frontage, adjacent),
      ),
    [parcel, roadSides, frontage, adjacent],
  )
  const placement = useMemo(
    () => (parcel ? findPlacement(parcel, range) : null),
    [parcel, range],
  )
  const building = useMemo(
    () => placement && toBuilding(placement, massing, dials),
    [placement, massing, dials],
  )
  const isUnreflected = frontage === null || adjacent === null
  const toggleSide = useCallback(
    (id: number) =>
      setRoadSides((previous) => {
        const next = new Set(previous)
        if (!next.delete(id)) next.add(id)
        return next
      }),
    [],
  )

  const move = (change: DialMove) =>
    setDials((previous) => moveDial(settle(previous, site), change, site))
  const drag = (key: DialMove['key']) => ({
    onChange: (value: number) => {
      setIsMoving(true)
      move({key, value} as DialMove)
    },
    onComplete: (value: number) => {
      setIsMoving(false)
      move({key, value} as DialMove)
    },
  })

  const {max} = massing
  const floorsCapped = limits.floors !== null || limits.height !== null
  const floorScale = floorsCapped
    ? max.floors
    : Math.max(screenFloors(site.limits), dials.floors)
  const height = metersText(massing.height)
  const drawingLabel = `실제 필지 위에 세운 ${dials.floors}층, 높이 ${height} 사각형 건물의 ${mode} 그림. 건폐율 ${percentText(massing.coverage)}, 용적률 ${percentText(massing.far)}`
  const isApplied = applied !== null && isEqual(applied, design)

  const placementNotice = () => {
    if (!parcel || !building || !placement) return null
    if (range === null) {
      return (
        <ArchiAlert
          type='warning'
          title='띄운 범위를 그리지 못함'
          description='필지 경계가 복잡해 대지 안의 공지를 뺀 범위를 계산하지 못했습니다. 건물이 범위 안에 있는지 직접 확인하세요.'
        />
      )
    }
    if (building.fits) return null
    const largest =
      Math.floor((placement.maxArea / siteArea) * 10_000 + 1e-6) / 100
    return (
      <ArchiAlert
        type='warning'
        title='사각형으로는 이 땅에 들어가지 않음'
        description={
          placement.maxArea > 0
            ? `들어가는 최대 건폐율은 약 ${percentText(largest)}입니다. 다른 모양이면 들어갈 수 있어 다이얼은 막지 않습니다.`
            : '대지 안의 공지를 띄우면 사각형 건물이 들어갈 자리가 남지 않습니다.'
        }
      />
    )
  }

  const drawing = () => {
    if (!pnu) {
      return (
        <p className='secondary m-0 p-6'>
          대지 식별번호(PNU)가 없어 필지 모양을 조회할 수 없습니다. 다이얼과
          면적 계산은 계속 쓸 수 있습니다.
        </p>
      )
    }
    if (parcelQuery.isLoading) {
      return (
        <p role='status' className='secondary m-0 p-6'>
          필지 모양을 조회하고 있습니다.
        </p>
      )
    }
    if (!parcel) {
      return (
        <div className='p-4'>
          <ArchiAlert
            type='error'
            title='필지 모양을 그리지 못함'
            description={`${parcelQuery.error?.message ?? '연속지적도에서 필지 경계를 읽지 못했습니다'}. 다이얼과 면적 계산은 계속 쓸 수 있습니다.`}
            action={
              <Button onClick={() => void parcelQuery.refetch()}>
                다시 조회
              </Button>
            }
          />
        </div>
      )
    }
    return (
      <MassingDrawing
        parcel={parcel}
        range={range}
        building={building}
        height={massing.height}
        mode={mode}
        azimuth={azimuth}
        roadSides={roadSides}
        activeSide={activeSide}
        label={drawingLabel}
        onRotate={setTurned}
        onToggleSide={toggleSide}
      />
    )
  }

  const totals = [
    ['1층 바닥면적', massing.firstFloorArea],
    ['상부층 바닥면적', dials.floors > 1 ? massing.upperFloorArea : null],
    ['용적률 산정용 연면적', massing.farFloorArea],
    ['전체 연면적', massing.grossFloorArea],
  ] as const

  return (
    <div className={`${styles.massing} flex flex-col gap-5`}>
      <div className='flex flex-wrap items-start justify-between gap-4'>
        <div className='min-w-0'>
          <h2
            id='massing-title'
            tabIndex={-1}
            className='address-title strong m-0'
          >
            입력한 조건의 규모 모형
          </h2>
          <p className='address-text secondary mt-1 mb-0'>
            {[addressText(address), buildingUse || '용도 미입력']
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className='caption secondary mt-1 mb-0 break-keep'>
            신축 단일 용도 · 법규 기준일 {limits.referenceDate}(오늘) · 실제로
            지을 수 있는 규모와 다를 수 있습니다.
          </p>
        </div>
        <div className='flex flex-wrap gap-2'>
          <Button
            icon={<ArrowLeftOutlined aria-hidden='true' />}
            onClick={onBack}
          >
            검토로 돌아가기
          </Button>
          <Button aria-haspopup='dialog' onClick={onEditLimits}>
            상한 수정
          </Button>
          <Button
            type='primary'
            disabled={isApplied}
            onClick={() => {
              onApply(design)
              setApplied(design)
            }}
          >
            {isApplied ? '건축계획에 반영함' : '건축계획에 반영'}
          </Button>
        </div>
      </div>
      <div role='status' className='sr-only'>
        {isApplied ? '시뮬레이션 값을 건축계획에 반영했습니다.' : ''}
      </div>
      <dl className='surface m-0 grid grid-cols-2 gap-3 p-3 break-keep min-[841px]:grid-cols-5 min-[1021px]:p-6'>
        <div className='min-w-0'>
          <dt className='secondary'>대지면적</dt>
          <dd className='m-0'>
            <span className='strong'>{areaText(siteArea)}</span>
            <span className='caption secondary block'>
              {limits.isRegisterArea
                ? '토지대장 참고값'
                : '입력한 법정 대지면적'}
            </span>
          </dd>
        </div>
        <LimitLine title='건폐율 상한' limit={limits.coverage} unit='%' />
        <LimitLine title='용적률 상한' limit={limits.far} unit='%' />
        <LimitLine title='층수 상한' limit={limits.floors} unit='층' />
        <LimitLine title='높이 상한' limit={limits.height} unit='m' />
      </dl>
      <div className='grid grid-cols-1 items-start gap-4 min-[841px]:gap-x-5 min-[841px]:grid-rows-[auto_1fr] min-[841px]:grid-cols-[minmax(0,34fr)_minmax(0,66fr)]'>
        <section
          aria-label='건물 그림'
          className='surface min-w-0 min-[841px]:col-start-2'
        >
          <div className='flex flex-wrap items-center justify-between gap-2 p-3'>
            <Segmented<ViewMode>
              aria-label='그림 보기 방식'
              value={mode}
              options={['3D', '평면']}
              onChange={setMode}
            />
            <span role='status' className='secondary'>
              {isPending(setback) && buildingUse ? '공지 다시 계산 중' : ''}
            </span>
            <div className='flex gap-2'>
              <Button
                aria-label='왼쪽으로 돌리기'
                icon={<UndoOutlined aria-hidden='true' />}
                disabled={mode === '평면' || !parcel}
                onClick={() => setTurned(azimuth - ROTATE_STEP)}
              />
              <Button
                aria-label='오른쪽으로 돌리기'
                icon={<RedoOutlined aria-hidden='true' />}
                disabled={mode === '평면' || !parcel}
                onClick={() => setTurned(azimuth + ROTATE_STEP)}
              />
            </div>
          </div>
          {drawing()}
          <dl className={`${styles.metricRow} m-0 grid grid-cols-2 gap-3 p-3 min-[1021px]:grid-cols-4`}>
            {totals.map(([title, value]) => (
              <div key={title} className='min-w-0'>
                <dt className='caption secondary break-keep'>{title}</dt>
                <dd className='strong m-0'>
                  {value === null ? '—' : areaText(value)}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section
          aria-labelledby='dials-title'
          className='surface min-w-0 p-3 min-[841px]:col-start-1 min-[841px]:row-span-2 min-[841px]:row-start-1 min-[1021px]:p-6'
        >
          <h3 id='dials-title' className='section-title strong mt-0 mb-1'>
            건물 크기 조절
          </h3>
          <p className='secondary mt-0 mb-1 break-keep'>
            다이얼은 상한에서 멈추고, 계산식으로 묶인 값은 함께 움직입니다.
          </p>
          <DialControl
            id='dial-coverage'
            label='건폐율'
            unit='%'
            value={massing.coverage}
            range={[0, limits.coverage.value]}
            step={0.01}
            precision={2}
            note={
              <>
                {endNote(
                  percentText(max.coverage),
                  limits.coverage,
                  max.coverage < Math.floor(limits.coverage.value * 100) / 100,
                  '용적률 상한에 맞춘 값',
                )}
                {massing.isReduced && (
                  <span className='strong block'>
                    용적률 상한에 맞춰 {percentText(dials.wantedCoverage)}에서
                    줄였습니다. 층수를 내리면 되돌아옵니다.
                  </span>
                )}
              </>
            }
            {...drag('coverage')}
          />
          <DialControl
            id='dial-far'
            label='용적률'
            unit='%'
            value={Math.floor(massing.far * 100 + 1e-6) / 100}
            range={[0, limits.far.value]}
            step={0.01}
            precision={2}
            note={endNote(
              percentText(max.far),
              limits.far,
              max.far < limits.far.value - 1,
              '건폐율 상한일 때의 용적률',
            )}
            {...drag('far')}
          />
          <DialControl
            id='dial-floors'
            label='지상층수'
            unit='층'
            value={dials.floors}
            range={[1, Math.max(2, floorScale)]}
            step={1}
            precision={0}
            note={
              floorsCapped
                ? `끝값 ${max.floors}층 · ${limits.floors && max.floors === limits.floors.value ? '층수 상한' : '높이 상한에서 계산한 층수'}`
                : `끝값 ${max.floors}층 · 화면의 조절 범위이며 법정 상한이 아닙니다`
            }
            {...drag('floors')}
          />
          <DialControl
            id='dial-floor-height'
            label='기준층고'
            unit='m'
            value={dials.floorHeight}
            range={FLOOR_HEIGHT_RANGE}
            step={0.1}
            precision={2}
            note={`높이 ${height} · 끝값 ${metersText(max.floorHeight)}${limits.height ? '' : ' · 높이 상한 확인 필요'}`}
            {...drag('floorHeight')}
          />
          <DialControl
            id='dial-upper-ratio'
            label='상부층 면적비'
            unit='%'
            value={dials.upperRatio}
            range={UPPER_RATIO_RANGE}
            step={1}
            precision={0}
            note='1층 바닥면적에 대한 2층 이상 각 층의 비율'
            {...drag('upperRatio')}
          />
          <DialControl
            id='dial-underground'
            label='지하 주차면적'
            unit='㎡'
            value={Math.round(dials.undergroundParking * 100) / 100}
            range={[0, Math.ceil(max.undergroundParking)]}
            step={1}
            precision={2}
            note='용적률에서 빠지고 전체 연면적에 들어갑니다. 끝값은 화면의 조절 범위입니다.'
            {...drag('undergroundParking')}
          />
          <div className='separated grid grid-cols-1 gap-3 pt-4'>
            <div>
              <label htmlFor='first-floor-height' className='mb-1 block'>
                1층 층고
              </label>
              <CommitNumberInput
                id='first-floor-height'
                value={dials.firstFloorHeight}
                unit='m'
                optional
                step={0.1}
                precision={2}
                min={0.1}
                placeholder='기준층고와 같음'
                onCommit={(value) => move({key: 'firstFloorHeight', value})}
              />
            </div>
            <div>
              <label htmlFor='ground-parking' className='mb-1 block'>
                지상 주차면적
              </label>
              <CommitNumberInput
                id='ground-parking'
                value={dials.groundParking}
                unit='㎡'
                optional
                step={10}
                precision={2}
                placeholder='미입력 · 빼지 않고 계산'
                describedBy='ground-parking-note'
                onCommit={(value) => move({key: 'groundParking', value})}
              />
              <p
                id='ground-parking-note'
                className='caption secondary mt-1 mb-0 break-keep'
              >
                건물 안에 있는 지상 주차장만 넣으세요. 용적률에서 뺍니다.
                {(dials.groundParking ?? 0) > massing.deductedParking &&
                  ` 지상층 면적을 넘어 ${areaText(massing.deductedParking)}만 뺐습니다.`}
              </p>
            </div>
            <div>
              <label htmlFor='underground-other' className='mb-1 block'>
                지하의 주차 외 면적
              </label>
              <CommitNumberInput
                id='underground-other'
                value={dials.undergroundOther}
                unit='㎡'
                optional
                step={10}
                precision={2}
                placeholder='미입력 · 더하지 않음'
                onCommit={(value) => move({key: 'undergroundOther', value})}
              />
            </div>
            {!!plan.parkingFloorArea && (
              <p className='caption secondary m-0 break-keep'>
                건축계획의 주차장 면적 {areaText(plan.parkingFloorArea)}를 지상
                주차면적으로 가져왔습니다. 지하에 있으면 고치세요.
              </p>
            )}
          </div>
        </section>
        <div className='flex min-w-0 flex-col gap-4 min-[841px]:col-start-2'>
          {placementNotice()}
          {parcel && isUnreflected && !isPending(setback) && (
            <ArchiAlert
              type='warning'
              title='공지 미반영'
              description={`${[
                frontage === null ? '건축선' : null,
                adjacent === null ? '인접 대지경계선' : null,
              ]
                .filter(Boolean)
                .join(
                  ', ',
                )}에서 띄울 거리를 알지 못해 띄우지 않고 그렸습니다. 확인한 거리를 아래에 입력하세요.`}
            />
          )}
          <SetbackPanel
            review={setback.data}
            waiting={queryStatus(setback, setbackMissing(settled))}
            isUpdating={isPending(setback) && !!buildingUse}
            choices={choices}
            onChoose={(boundary: SetbackBoundary, choice: BoundaryChoice) =>
              setChoices((previous) => ({...previous, [boundary]: choice}))
            }
            onRetry={() => void setback.refetch()}
            sides={parcel?.sides ?? []}
            roadSides={roadSides}
            onToggleSide={toggleSide}
            onPoint={setActiveSide}
          />
          <ScaleReview
            massing={massing}
            dials={dials}
            limits={limits}
            isUpdating={
              !!buildingUse && (isPending(openSpace) || isPending(parking))
            }
            buildingUse={toReview(useReview, buildingUse ? [] : ['용도'])}
            openSpace={toReview(openSpace, openSpaceMissing(settled))}
            parking={toReview(parking, parkingMissing(settled))}
          />
        </div>
      </div>
      <section
        aria-labelledby='floor-area-title'
        className='surface min-w-0 p-3 min-[1021px]:p-6'
      >
        <h3 id='floor-area-title' className='section-title strong mt-0 mb-3'>
          층별 면적표
        </h3>
        <FloorAreaTable massing={massing} dials={dials} />
      </section>
      <ArchiAlert
        type='info'
        title='이 모형에 반영하지 않은 것'
        description={NOT_REFLECTED}
      />
    </div>
  )
}

export default MassingPage
