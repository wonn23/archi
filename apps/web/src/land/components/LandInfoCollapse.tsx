import type {Address, RegulationMetricLimit} from '@archi/types'
import ArchiAlert from '@/components/ArchiAlert'
import {metricGridClass} from '@/components/metricGrid'
import ReviewGroups from '@/review/components/ReviewGroups'
import type {ReviewEntry} from '@/review/components/ReviewItemLabel'
import {
  applicabilityStatus,
  limitStatus,
  queryStatus,
  verdictStatus,
} from '@/review/reviewStatus'
import {roundNumber} from '@/lib/roundNumber'
import {spacesText} from '@/parking-requirements/parkingFormat'
import ParkingRequirementCard from '@/parking-requirements/components/ParkingRequirementCard'
import {sumBy} from 'lodash'
import type {FunctionComponent} from 'react'
import type {LandDetailQueries} from '@/land/land.queries'
import RegulationReviewTable from '@/regulation-limits/components/RegulationReviewTable'
import NorthSunlightReviewResult from '@/north-sunlight-review/components/NorthSunlightReviewResult'
import {useNorthSunlightReviewQuery} from '@/north-sunlight-review/northSunlightReview.queries'
import HeightRegulationPanel from '@/height-regulations/components/HeightRegulationPanel'
import {useHeightRegulationsQuery} from '@/height-regulations/heightRegulations.queries'
import {useOpenSpaceReviewQuery} from '@/open-space/openSpaceReview.queries'
import {toParkingReviewItem} from '@/parking-requirements/parkingReviewItem'
import {useParkingRequirementQuery} from '@/parking-requirements/parkingRequirement.queries'
import {useSetbackReviewQuery} from '@/setback/setbackReview.queries'
import ReviewItemPanel from '@/review/components/ReviewItemPanel'
import {
  type DesignValues,
  missingText,
  northSunlightMissing,
  openSpaceMissing,
  parkingMissing,
  regulationMissing,
  setbackMissing,
  toNorthSunlightQuery,
  toOpenSpaceQuery,
  toParkingQuery,
  toRegulationLimitsQuery,
  toSetbackQuery,
} from '@/land/designValues'
import {groupLandUseLaws} from '@/land/landUseLawGroups'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import LandCharacteristicPanel from './LandCharacteristicPanel'
import LandUseLawPanel from './LandUseLawPanel'
import LandUsePlanPanel from './LandUsePlanPanel'
import LandUseRegulationPanel from './LandUseRegulationPanel'
import {QueryState} from './QueryState'

interface LandInfoCollapseProps {
  address: Address
  queries: LandDetailQueries
  /** 입력 카드의 용도·규모. 행위제한정보·법정 한도·공개공지·대지 안의 공지·주차대수·정북 일조 조회에 쓴다. */
  design: DesignValues
  onSearch: (keyword: string) => void
}

/** 대지 전체 한도가 없을 때 단일 지역 수치는 참고값으로만 제시한다. */
const limitSummary = (metric: RegulationMetricLimit | undefined) => {
  if (!metric) return {value: '—', note: '한도 확인 필요'}
  const {limitPercent, maxAreaSqm, zones} = metric
  if (limitPercent !== null) {
    return {
      value: `${limitPercent}%`,
      note:
        maxAreaSqm !== null
          ? `${roundNumber(maxAreaSqm)}㎡ 이하`
          : '면적 확인 필요',
    }
  }
  if (zones.length === 1 && zones[0].limitPercent !== null) {
    return {value: `${zones[0].limitPercent}%`, note: '지역 기준 · 참고'}
  }
  return {
    value: '—',
    note: zones.length > 1 ? '지역별 기준 확인' : '한도 확인 필요',
  }
}

const WAITING_PLANS = '토지이용계획 조회가 끝나면 조회합니다'

/** 주소를 고르면 PNU로 토지 정보를 자동 조회해 항목별로 접어 보여 준다. 행위제한정보는 용도를 고른 뒤에 조회한다. */
const LandInfoCollapse: FunctionComponent<LandInfoCollapseProps> = ({
  address,
  queries,
  design,
  onSearch,
}) => {
  const {pnu} = address
  const {landUseNm} = design
  const {characteristic, plans, laws, regulations} = queries
  const limits = useRegulationLimitsQuery(toRegulationLimitsQuery(pnu, design))
  const height = useHeightRegulationsQuery(pnu)
  const openSpace = useOpenSpaceReviewQuery(toOpenSpaceQuery(pnu, design))
  const setback = useSetbackReviewQuery(toSetbackQuery(pnu, design))
  const parkingQuery = toParkingQuery(pnu, design)
  const parking = useParkingRequirementQuery(parkingQuery)
  const parkingItem = parking.data && toParkingReviewItem(parking.data)
  const sunlight = useNorthSunlightReviewQuery(
    toNorthSunlightQuery(pnu, design),
  )

  // 걸린 지역지구가 없으면 규제 조회를 하지 않는다.
  const noPlans = plans.data?.length === 0
  const regulationWaiting = noPlans
    ? '걸린 용도지역·지구가 없습니다'
    : WAITING_PLANS

  const planFailure = plans.isError && (
    <QueryState query={plans} title='토지이용계획'>
      {() => null}
    </QueryState>
  )
  const useMissing = regulationMissing(design)
  const useDetails = planFailure || (
    <QueryState
      title='행위제한정보'
      query={regulations}
      waiting={missingText(useMissing) ?? regulationWaiting}
      isEmpty={(data) => data.length === 0}
    >
      {(data) => <LandUseRegulationPanel data={data} />}
    </QueryState>
  )
  const count = (n?: number) =>
    n === undefined ? '—' : `${n.toLocaleString('ko-KR')}건`
  const sources: ReviewEntry[] = [
    {
      key: 'characteristic',
      title: '토지특성',
      searchKeyword: characteristic.data?.prposArea1Nm || '용도지역',
      headline: characteristic.data?.prposArea1Nm,
      status: queryStatus(characteristic),
      children: (
        <QueryState query={characteristic} title='토지특성'>
          {(data) => <LandCharacteristicPanel data={data} />}
        </QueryState>
      ),
    },
    {
      key: 'plans',
      title: '토지이용계획',
      headline: count(plans.data?.length),
      status: queryStatus(plans),
      children: (
        <QueryState
          query={plans}
          title='토지이용계획'
          isEmpty={(data) => data.length === 0}
        >
          {(data) => <LandUsePlanPanel data={data} />}
        </QueryState>
      ),
    },
    {
      key: 'laws',
      title: '규제 법령정보',
      searchKeyword: '용도지역',
      headline: count(
        laws.data &&
          sumBy(groupLandUseLaws(laws.data), ({articles}) => articles.length),
      ),
      status: plans.isError ? '조회 실패' : queryStatus(laws),
      children: planFailure || (
        <QueryState
          query={laws}
          title='규제 법령정보'
          waiting={regulationWaiting}
          isEmpty={(data) => data.length === 0}
        >
          {(data) => <LandUseLawPanel data={data} />}
        </QueryState>
      ),
    },
    {
      key: 'regulations',
      title: '행위제한정보',
      searchKeyword: landUseNm || '행위제한',
      headline: count(
        regulations.data?.filter((item) => item.acts.length > 0).length,
      ),
      status: plans.isError
        ? '조회 실패'
        : queryStatus(regulations, useMissing),
      children: useDetails,
    },
    {
      key: 'height',
      title: '층수·높이 관련 조문',
      searchKeyword: '건축물의 높이',
      headline: count(
        height.data &&
          height.data.laws.length +
            height.data.ordinanceArticles.length +
            height.data.collectedClauses.length,
      ),
      status: queryStatus(
        height,
        [],
        height.data?.failures.length ? '일부 누락' : '조회 성공',
      ),
      children: (
        <QueryState query={height} title='층수·높이 관련 조문'>
          {(data) => <HeightRegulationPanel data={data} />}
        </QueryState>
      ),
    },
  ]

  const metrics = (['건폐율', '용적률'] as const).map((name) => {
    const metric = limits.data?.metrics.find((item) => item.metric === name)
    const {value, note} = limitSummary(metric)
    const status = queryStatus(
      limits,
      [],
      metric ? limitStatus[metric.status] : '확인 필요',
    )
    return {name, value, note, status, metric}
  })
  const useEntry: ReviewEntry = {
    key: 'use',
    title: '건물 용도',
    searchKeyword: landUseNm || '건축물의 용도',
    headline: landUseNm,
    status: plans.isError
      ? '조회 실패'
      : noPlans && !useMissing.length
        ? '확인 필요'
        : queryStatus(regulations, useMissing, '직접 판단'),
    children: (
      <div className='flex flex-col gap-3'>
        {regulations.data && (
          <ArchiAlert
            type='info'
            title='용도별 허용 여부'
            description='지역지구별 조건과 예외를 대조해 판단하세요.'
          />
        )}
        {useDetails}
      </div>
    ),
  }
  const limitEntries: ReviewEntry[] = metrics.map(
    ({name, value, status, metric}) => ({
      key: name,
      title: name,
      status,
      headline:
        value === '—'
          ? metric?.zones.length
            ? '지역별 확인'
            : '—'
          : metric?.limitPercent != null
            ? `${value} 이하`
            : `${value} (참고)`,
      children: (
        <QueryState query={limits} title={name}>
          {(data) => <RegulationReviewTable data={data} metricName={name} />}
        </QueryState>
      ),
    }),
  )
  const siteEntries: ReviewEntry[] = [
    {
      key: 'open-space',
      title: '공개공지',
      headline: openSpace.data?.headline,
      status: queryStatus(
        openSpace,
        openSpaceMissing(design),
        openSpace.data && applicabilityStatus[openSpace.data.applicability],
      ),
      children: (
        <QueryState
          title='공개공지'
          query={openSpace}
          waiting={missingText(openSpaceMissing(design))}
        >
          {(data) => <ReviewItemPanel item={data} />}
        </QueryState>
      ),
    },
    {
      key: 'setback',
      title: '대지 안의 공지',
      headline: setback.data?.headline,
      status: queryStatus(
        setback,
        setbackMissing(design),
        setback.data && applicabilityStatus[setback.data.applicability],
      ),
      children: (
        <QueryState
          title='대지 안의 공지'
          query={setback}
          waiting={missingText(setbackMissing(design))}
        >
          {(data) => <ReviewItemPanel item={data} />}
        </QueryState>
      ),
    },
  ]
  const parkingEntry: ReviewEntry = {
    key: 'parking',
    title: '부설주차장',
    headline:
      parking.data?.status === '확인필요' && parking.data.minSpaces !== null
        ? `${spacesText(parking.data.minSpaces)} 예상`
        : parkingItem?.headline,
    status: queryStatus(
      parking,
      parkingMissing(design),
      parkingItem && applicabilityStatus[parkingItem.applicability],
    ),
    children: (
      <QueryState
        title='부설주차장'
        query={parking}
        waiting={missingText(parkingMissing(design))}
      >
        {(data) => (
          <div className='flex flex-col gap-4'>
            <ParkingRequirementCard query={parkingQuery} />
            <ReviewItemPanel item={toParkingReviewItem(data)} />
          </div>
        )}
      </QueryState>
    ),
  }
  const sunEntry: ReviewEntry = {
    key: 'north-sunlight',
    title: '정북 일조',
    searchKeyword: '일조',
    headline: sunlight.data
      ? `높이 ${sunlight.data.buildingHeightM}m · 이격 ${sunlight.data.actualDistanceM}m`
      : null,
    status: queryStatus(
      sunlight,
      northSunlightMissing(design),
      sunlight.data && verdictStatus[sunlight.data.verdict],
    ),
    children: (
      <QueryState
        title='정북 일조'
        query={sunlight}
        waiting={missingText(northSunlightMissing(design))}
      >
        {(data) => <NorthSunlightReviewResult data={data} />}
      </QueryState>
    ),
  }
  const groups = [
    {title: '용도와 규모', entries: [useEntry, ...limitEntries]},
    {title: '대지와 배치', entries: siteEntries},
    {title: '주차', entries: [parkingEntry]},
    {title: '높이와 일조', entries: [sunEntry]},
  ]

  const spaces = parking.isError ? null : parking.data?.minSpaces
  const parkingValue = spaces != null ? spacesText(spaces) : '—'
  const gridClass = metricGridClass([
    ...metrics.map(({value}) => value),
    parkingValue,
  ])
  const parkingNote = () => {
    if (parking.isLoading) return '조회 중'
    if (parking.isError) return '조회 실패'
    if (!pnu) return '대지 확인 필요'
    if (!parkingQuery) return '입력 필요'
    if (parking.data?.status === '확정') return '최소 대수'
    return spaces != null ? '예상 · 확인 필요' : '확인 필요'
  }
  return (
    <>
      <dl
        aria-live='polite'
        className={`${gridClass} surface m-0 grid grid-cols-3 gap-2 p-3 min-[841px]:p-4 min-[1021px]:p-6`}
      >
        {metrics.map(({name, value, note}) => {
          return (
            <div key={name} className='min-w-0'>
              <dt className='secondary'>{name} 한도</dt>
              <dd className='metric-value mx-0 my-1'>
                {limits.isError ? '—' : value}
              </dd>
              <dd className='caption secondary m-0'>
                {limits.isLoading
                  ? '조회 중'
                  : limits.isError
                    ? '조회 실패'
                    : note}
              </dd>
            </div>
          )
        })}
        <div className='min-w-0'>
          <dt className='secondary'>부설주차장</dt>
          <dd className='metric-value mx-0 my-1'>{parkingValue}</dd>
          <dd className='caption secondary m-0'>{parkingNote()}</dd>
        </div>
      </dl>
      <ReviewGroups groups={groups} sources={sources} onSearch={onSearch} />
    </>
  )
}

export default LandInfoCollapse
