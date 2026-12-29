import type {Address, RegulationLimits} from '@archi/types'
import type {UseQueryResult} from '@tanstack/react-query'
import {
  limitViews,
  mixedDifference,
  measured,
  planRateText,
} from '@/regulation-limits/limitPresentation'
import {METRIC} from '@/regulation-limits/regulationReview'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import ArchiAlert from '@/components/ArchiAlert'
import {metricGridClass} from '@/components/metricGrid'
import ReviewGroups from '@/review/components/ReviewGroups'
import type {ReviewEntry} from '@/review/components/ReviewItemLabel'
import {applicabilityStatus, queryStatus} from '@/review/reviewStatus'
import {spacesText} from '@/parking-requirements/parkingFormat'
import ParkingRequirementCard from '@/parking-requirements/components/ParkingRequirementCard'
import {sumBy} from 'lodash'
import type {FunctionComponent} from 'react'
import type {LandDetailQueries} from '@/land/land.queries'
import {characteristicZoneText} from '@/land/landFormat'
import AreaDifference from '@/regulation-limits/components/AreaDifference'
import RegulationReviewTable from '@/regulation-limits/components/RegulationReviewTable'
import HeightRegulationPanel from '@/height-regulations/components/HeightRegulationPanel'
import {useHeightRegulationsQuery} from '@/height-regulations/heightRegulations.queries'
import {useBuildingUseReviewQuery} from '@/building-use/buildingUseReview.queries'
import {useOpenSpaceReviewQuery} from '@/open-space/openSpaceReview.queries'
import {toParkingReviewItem} from '@/parking-requirements/parkingReviewItem'
import {useParkingRequirementQuery} from '@/parking-requirements/parkingRequirement.queries'
import {useSetbackReviewQuery} from '@/setback/setbackReview.queries'
import ReviewItemPanel from '@/review/components/ReviewItemPanel'
import {
  type DesignValues,
  type AreaErrors,
  missingText,
  openSpaceMissing,
  parkingMissing,
  regulationMissing,
  setbackMissing,
  toBuildingUseQuery,
  toOpenSpaceQuery,
  toParkingQuery,
  toSetbackQuery,
} from '@/land/designValues'
import {groupLandUseLaws} from '@/land/landUseLawGroups'
import LandCharacteristicPanel from './LandCharacteristicPanel'
import LandUseLawPanel from './LandUseLawPanel'
import {groupLandUsePlans} from '@/land/landUsePlanGroups'
import LandUsePlanPanel from './LandUsePlanPanel'
import LandUseRegulationPanel from './LandUseRegulationPanel'
import {QueryState} from './QueryState'

interface LandInfoCollapseProps {
  address: Address
  queries: LandDetailQueries
  /** 입력 카드의 용도·규모. 행위제한정보·법정 한도·공개공지·대지 안의 공지·주차대수 조회에 쓴다. */
  design: DesignValues
  limits: UseQueryResult<RegulationLimits>
  errors: AreaErrors
  onSearch: (keyword: string) => void
}

const WAITING_PLANS = '토지이용계획 조회가 끝나면 조회합니다'

/** 주소를 고르면 PNU로 토지 정보를 자동 조회해 항목별로 접어 보여 준다. 행위제한정보는 용도를 고른 뒤에 조회한다. */
const LandInfoCollapse: FunctionComponent<LandInfoCollapseProps> = ({
  address,
  queries,
  design,
  limits,
  errors,
  onSearch,
}) => {
  const {pnu} = address
  const {landUseNm} = design
  const {characteristic, plans, laws, regulations} = queries
  const height = useHeightRegulationsQuery(pnu)
  const buildingUse = useBuildingUseReviewQuery(toBuildingUseQuery(pnu, design))
  const openSpace = useOpenSpaceReviewQuery(toOpenSpaceQuery(pnu, design))
  const setback = useSetbackReviewQuery(toSetbackQuery(pnu, design))
  const parkingQuery = toParkingQuery(pnu, design)
  const parking = useParkingRequirementQuery(parkingQuery)
  const parkingItem = parking.data && toParkingReviewItem(parking.data)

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
      headline:
        characteristic.data && characteristicZoneText(characteristic.data),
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
      // 표에 보이는 줄 수와 같게 이름으로 묶은 수를 적는다.
      headline: count(plans.data && groupLandUsePlans(plans.data).length),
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

  const metrics = limitViews(
    limits.isError ? undefined : limits.data,
    errors,
    limits.isError
      ? '조회 실패'
      : !pnu
        ? '확인 필요'
        : limits.isPending || limits.isPlaceholderData
          ? '조회 중'
          : '확인 필요',
  )
  // 같은 판정이 지역마다 반복될 때는 상태 칩 한 곳에만 표시한다.
  const useHeadline = buildingUse.data?.headline
  const useSummary =
    useHeadline?.split(' · ').every((part) => part.endsWith(' 직접 판단')) &&
    buildingUse.data?.applicability === '직접판단'
      ? useHeadline.replaceAll(' 직접 판단', '')
      : useHeadline
  const useEntry: ReviewEntry = {
    key: 'use',
    title: '건물 용도',
    searchKeyword: landUseNm || '건축물의 용도',
    headline: buildingUse.data
      ? [landUseNm, useSummary].filter(Boolean).join(' · ')
      : landUseNm,
    status: queryStatus(
      buildingUse,
      useMissing,
      buildingUse.data && applicabilityStatus[buildingUse.data.applicability],
    ),
    children: (
      <div className='flex flex-col gap-5'>
        <QueryState
          title='건물 용도'
          query={buildingUse}
          waiting={missingText(useMissing)}
        >
          {(data) => <ReviewItemPanel item={data} />}
        </QueryState>
        {!useMissing.length && (
          <section className='flex flex-col gap-2'>
            <div className='strong body-copy'>지역지구별 행위제한정보</div>
            {useDetails}
          </section>
        )}
      </div>
    ),
  }
  const limitEntry: ReviewEntry = {
    key: 'limits',
    title: '건폐율·용적률',
    searchKeyword: metrics.map(({title}) => title),
    indicators: metrics,
    children: errors.siteArea ? (
      <ArchiAlert
        type='warning'
        title='대지면적 입력 필요'
        description={errors.siteArea}
      />
    ) : (
      <QueryState
        query={limits}
        title='건폐율·용적률'
        waiting={pnu ? '조회 중' : '대지 식별번호를 확인하세요.'}
      >
        {(data) => (
          <RegulationReviewTable
            data={data}
            views={metrics}
            characteristic={characteristic.data?.lndpclAr}
          />
        )}
      </QueryState>
    ),
  }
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
  const groups = [
    {title: '용도와 규모', entries: [useEntry, limitEntry]},
    {title: '대지와 배치', entries: siteEntries},
    {title: '주차', entries: [parkingEntry]},
  ]

  const spaces = parking.isError ? null : parking.data?.minSpaces
  const parkingValue = spaces != null ? spacesText(spaces) : '—'
  const gridClass = metricGridClass([
    ...metrics.map(({rate, referenceTotal}) =>
      referenceTotal != null ? measured(referenceTotal, '㎡') : (rate ?? ''),
    ),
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
        className={`${gridClass} limit-summary surface m-0 grid gap-3 p-3 min-[841px]:p-4 min-[1021px]:p-6`}
      >
        {metrics.map((item) => {
          const {
            title,
            headline,
            status,
            rate,
            maximum,
            referenceTotal,
            weightedRate,
            planRate,
            margin,
          } = item
          return (
            <div key={title} className='min-w-0'>
              <dt className='secondary'>
                {referenceTotal != null
                  ? METRIC[title].area
                  : `${title} 일반 상한`}
              </dt>
              <dd
                className={`${referenceTotal != null || rate || headline === '—' ? 'metric-value' : 'strong'} mx-0 my-1`}
              >
                {referenceTotal != null
                  ? measured(referenceTotal, '㎡')
                  : headline}
              </dd>
              {referenceTotal != null && (
                <dd className='caption secondary m-0'>
                  {weightedRate === undefined
                    ? '지역별 합계 · 참고'
                    : weightedRate == null
                      ? '가중평균 확인 필요'
                      : `가중평균 ${measured(weightedRate, '%')} · 참고`}
                </dd>
              )}
              {maximum != null && (
                <dd className='caption secondary m-0'>
                  {measured(maximum, '㎡')} 이하
                </dd>
              )}
              {planRate != null && (
                <dd className='secondary mx-0 mt-1'>
                  계획 {planRateText(item)}
                </dd>
              )}
              {margin && (
                <dd className='mx-0 my-1'>
                  <AreaDifference text={margin} status={status} />
                </dd>
              )}
              {item.review?.rows.length && item.planArea != null ? (
                <dd className='secondary m-0'>
                  계획 합계 {measured(item.planArea, '㎡', 4)}
                </dd>
              ) : null}
              {item.review?.rows.map(({name, marginSqm}) =>
                marginSqm == null ? null : (
                  <dd className='mx-0 mt-2 mb-0' key={name}>
                    <AreaDifference
                      name={name}
                      text={mixedDifference(marginSqm)!}
                      status={
                        status === '적합' || status === '부적합'
                          ? marginSqm.startsWith('-')
                            ? '부적합'
                            : '적합'
                          : status
                      }
                    />
                  </dd>
                ),
              )}
              <dd className='mx-0 mt-2'>
                <ReviewStatusChip status={status} />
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
