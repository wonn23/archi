import type {Address} from '@archi/types'
import {Collapse} from 'antd'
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
import NorthSunlightReviewPanel from '@/north-sunlight-review/components/NorthSunlightReviewPanel'
import HeightRegulationPanel from '@/height-regulations/components/HeightRegulationPanel'
import {useHeightRegulationsQuery} from '@/height-regulations/heightRegulations.queries'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import LandCharacteristicPanel from './LandCharacteristicPanel'
import LandUseLawPanel from './LandUseLawPanel'
import LandUsePlanPanel from './LandUsePlanPanel'
import LandUseRegulationPanel from './LandUseRegulationPanel'
import {QueryState, QueryStatusTag} from './QueryState'

interface LandInfoCollapseProps {
  address: Address
  /** 행위제한정보를 조회할 토지이용행위명. */
  landUseNm: string
}

const WAITING_PLANS = '토지이용계획 조회가 끝나면 조회합니다'

/** 주소를 고르면 PNU로 토지 정보를 자동 조회해 항목별로 접어 보여 준다. 행위제한정보는 용도를 고른 뒤에 조회한다. */
const LandInfoCollapse: FunctionComponent<LandInfoCollapseProps> = ({
  address,
  landUseNm,
}) => {
  const {pnu} = address
  const characteristic = useLandCharacteristicQuery(pnu)
  const {plans, areaCd, ucodeList} = useRegulationTarget(pnu)
  const laws = useLandUseLawsQuery(areaCd, ucodeList)
  const regulations = useLandUseRegulationsQuery(areaCd, ucodeList, landUseNm)
  const limits = useRegulationLimitsQuery(pnu)
  const height = useHeightRegulationsQuery(pnu)

  // 걸린 지역지구가 없으면 규제 조회를 하지 않는다.
  const noPlans = plans.data?.length === 0
  const regulationWaiting = noPlans
    ? '걸린 용도지역·지구가 없습니다'
    : WAITING_PLANS

  return (
    <Collapse
      // 주소를 고르면 층수·높이 관련 조문을 바로 보여 준다.
      defaultActiveKey={['height']}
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
          key: 'height',
          label: '층수·높이 관련 조문',
          extra: (
            <QueryStatusTag
              query={height}
              count={
                height.data &&
                height.data.laws.length + height.data.ordinanceArticles.length
              }
            />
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
          key: 'north-sunlight',
          label: '정북 일조 높이제한(설계값 판정)',
          // 주소를 바꾸면 이전 대지의 설계값·판정을 지운다.
          children: <NorthSunlightReviewPanel key={pnu} pnu={pnu} />,
        },
        {
          key: 'laws',
          label: '토지이용규제 법령정보',
          extra: <QueryStatusTag query={laws} count={laws.data?.length} />,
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
                landUseNm ? regulationWaiting : '용도를 선택하면 조회합니다'
              }
              isEmpty={(data) => data.length === 0}
            >
              {(data) => <LandUseRegulationPanel data={data} />}
            </QueryState>
          ),
        },
      ]}
    />
  )
}

export default LandInfoCollapse
