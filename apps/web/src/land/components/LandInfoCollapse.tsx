import type {Address} from '@archi/types'
import {Collapse, Flex, Tag} from 'antd'
import {sumBy} from 'lodash'
import type {FunctionComponent} from 'react'
import {
  useLandCharacteristicQuery,
  useLandUseLawsQuery,
  useLandUseRegulationsQuery,
  useRegulationTarget,
} from '@/land/land.queries'
import RegulationReviewTable, {
  RegulationStatusTag,
} from '@/regulation-limits/components/RegulationReviewTable'
import NorthSunlightReviewResult from '@/north-sunlight-review/components/NorthSunlightReviewResult'
import NorthSunlightVerdictTag from '@/north-sunlight-review/components/NorthSunlightVerdictTag'
import {useNorthSunlightReviewQuery} from '@/north-sunlight-review/northSunlightReview.queries'
import HeightRegulationPanel from '@/height-regulations/components/HeightRegulationPanel'
import {useHeightRegulationsQuery} from '@/height-regulations/heightRegulations.queries'
import {useOpenSpaceReviewQuery} from '@/open-space/openSpaceReview.queries'
import {
  PARKING_TITLE,
  toParkingReviewItem,
} from '@/parking-requirements/parkingReviewItem'
import {useParkingRequirementQuery} from '@/parking-requirements/parkingRequirement.queries'
import {useSetbackReviewQuery} from '@/setback/setbackReview.queries'
import ReviewApplicabilityTag from '@/review/components/ReviewApplicabilityTag'
import ReviewItemLabel from '@/review/components/ReviewItemLabel'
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
import {QueryState, QueryStatusTag} from './QueryState'

interface LandInfoCollapseProps {
  address: Address
  /** 입력 카드의 용도·규모. 행위제한정보·법정 한도·공개공지·대지 안의 공지·주차대수·정북 일조 조회에 쓴다. */
  design: DesignValues
}

const WAITING_PLANS = '토지이용계획 조회가 끝나면 조회합니다'

/** 주소를 고르면 PNU로 토지 정보를 자동 조회해 항목별로 접어 보여 준다. 행위제한정보는 용도를 고른 뒤에 조회한다. */
const LandInfoCollapse: FunctionComponent<LandInfoCollapseProps> = ({
  address,
  design,
}) => {
  const {pnu} = address
  const {landUseNm} = design
  const characteristic = useLandCharacteristicQuery(pnu)
  const {plans, areaCd, ucodeList} = useRegulationTarget(pnu)
  const laws = useLandUseLawsQuery(areaCd, ucodeList)
  const regulations = useLandUseRegulationsQuery(areaCd, ucodeList, landUseNm)
  const limits = useRegulationLimitsQuery(toRegulationLimitsQuery(pnu, design))
  const height = useHeightRegulationsQuery(pnu)
  const openSpace = useOpenSpaceReviewQuery(toOpenSpaceQuery(pnu, design))
  const setback = useSetbackReviewQuery(toSetbackQuery(pnu, design))
  const parking = useParkingRequirementQuery(toParkingQuery(pnu, design))
  const parkingItem = parking.data && toParkingReviewItem(parking.data)
  const sunlight = useNorthSunlightReviewQuery(
    toNorthSunlightQuery(pnu, design),
  )

  // 걸린 지역지구가 없으면 규제 조회를 하지 않는다.
  const noPlans = plans.data?.length === 0
  const regulationWaiting = noPlans
    ? '걸린 용도지역·지구가 없습니다'
    : WAITING_PLANS

  return (
    <Collapse
      classNames={{header: 'flex-wrap gap-y-2', title: 'basis-44'}}
      items={[
        {
          key: 'characteristic',
          label: '토지특성',
          extra: <QueryStatusTag query={characteristic} />,
          children: (
            <QueryState query={characteristic}>
              {(data) => <LandCharacteristicPanel data={data} />}
            </QueryState>
          ),
        },
        {
          key: 'plans',
          label: '토지이용계획',
          extra: <QueryStatusTag query={plans} count={plans.data?.length} />,
          children: (
            <QueryState query={plans} isEmpty={(data) => data.length === 0}>
              {(data) => <LandUsePlanPanel data={data} />}
            </QueryState>
          ),
        },
        {
          key: 'laws',
          label: '토지이용규제 법령정보',
          extra: (
            <QueryStatusTag
              query={laws}
              // 화면에 보이는 조문 수와 맞춘다.
              count={
                laws.data &&
                sumBy(
                  groupLandUseLaws(laws.data),
                  ({articles}) => articles.length,
                )
              }
            />
          ),
          children: (
            <QueryState
              query={laws}
              waiting={regulationWaiting}
              isEmpty={(data) => data.length === 0}
            >
              {(data) => <LandUseLawPanel data={data} />}
            </QueryState>
          ),
        },
        {
          key: 'regulations',
          label: '토지이용규제 행위제한정보',
          extra: (
            <QueryStatusTag
              query={regulations}
              missing={regulationMissing(design)}
              // 카드로 보이는 지역지구 수와 맞춘다.
              count={
                regulations.data?.filter((item) => item.acts.length > 0).length
              }
            />
          ),
          children: (
            <QueryState
              query={regulations}
              waiting={
                missingText(regulationMissing(design)) ?? regulationWaiting
              }
              isEmpty={(data) => data.length === 0}
            >
              {(data) => <LandUseRegulationPanel data={data} />}
            </QueryState>
          ),
        },
        {
          key: 'height',
          label: '층수·높이 관련 조문',
          extra: (
            <Flex gap={4}>
              {!!height.data?.failures.length && (
                <Tag color='warning' className='m-0'>
                  일부 받지 못함
                </Tag>
              )}
              <QueryStatusTag
                query={height}
                count={
                  height.data &&
                  height.data.laws.length +
                    height.data.ordinanceArticles.length +
                    height.data.collectedClauses.length
                }
              />
            </Flex>
          ),
          children: (
            <QueryState query={height}>
              {(data) => <HeightRegulationPanel data={data} />}
            </QueryState>
          ),
        },
        {
          key: 'limits',
          label: '법정 한도(건폐율·용적률)',
          extra: limits.data ? (
            <RegulationStatusTag status={limits.data.status} />
          ) : (
            <QueryStatusTag query={limits} />
          ),
          children: (
            <QueryState query={limits}>
              {(data) => <RegulationReviewTable data={data} />}
            </QueryState>
          ),
        },
        {
          key: 'open-space',
          label: (
            <ReviewItemLabel
              title='공개공지'
              headline={openSpace.data?.headline}
            />
          ),
          extra: openSpace.data ? (
            <ReviewApplicabilityTag
              applicability={openSpace.data.applicability}
            />
          ) : (
            <QueryStatusTag
              query={openSpace}
              missing={openSpaceMissing(design)}
            />
          ),
          children: (
            <QueryState
              query={openSpace}
              waiting={missingText(openSpaceMissing(design))}
            >
              {(data) => <ReviewItemPanel item={data} />}
            </QueryState>
          ),
        },
        {
          key: 'setback',
          label: (
            <ReviewItemLabel
              title='대지 안의 공지'
              headline={setback.data?.headline}
            />
          ),
          extra: setback.data ? (
            <ReviewApplicabilityTag
              applicability={setback.data.applicability}
            />
          ) : (
            <QueryStatusTag query={setback} missing={setbackMissing(design)} />
          ),
          children: (
            <QueryState
              query={setback}
              waiting={missingText(setbackMissing(design))}
            >
              {(data) => <ReviewItemPanel item={data} />}
            </QueryState>
          ),
        },
        {
          key: 'parking',
          label: (
            <ReviewItemLabel
              title={PARKING_TITLE}
              headline={parkingItem?.headline}
            />
          ),
          extra: parkingItem ? (
            <ReviewApplicabilityTag applicability={parkingItem.applicability} />
          ) : (
            <QueryStatusTag query={parking} missing={parkingMissing(design)} />
          ),
          children: (
            <QueryState
              query={parking}
              waiting={missingText(parkingMissing(design))}
            >
              {(data) => <ReviewItemPanel item={toParkingReviewItem(data)} />}
            </QueryState>
          ),
        },
        {
          key: 'north-sunlight',
          label: '정북 일조 높이제한(설계값 판정)',
          extra: sunlight.data ? (
            <NorthSunlightVerdictTag verdict={sunlight.data.verdict} />
          ) : (
            <QueryStatusTag
              query={sunlight}
              missing={northSunlightMissing(design)}
            />
          ),
          children: (
            <QueryState
              query={sunlight}
              waiting={missingText(northSunlightMissing(design))}
            >
              {(data) => <NorthSunlightReviewResult data={data} />}
            </QueryState>
          ),
        },
      ]}
    />
  )
}

export default LandInfoCollapse
