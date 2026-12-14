import type {Address} from '@archi/types'
import {Collapse, Tag} from 'antd'
import {type FunctionComponent, useState} from 'react'
import {
  useLandCharacteristicQuery,
  useLandRegisterQuery,
  useLandUseLawsQuery,
  useLandUseRegulationsQuery,
  useRegulationTarget,
} from '@/land/land.queries'
import AddressPanel from './AddressPanel'
import LandCharacteristicPanel from './LandCharacteristicPanel'
import LandRegisterPanel from './LandRegisterPanel'
import LandUseActivitySelect from './LandUseActivitySelect'
import LandUseLawPanel from './LandUseLawPanel'
import LandUsePlanPanel from './LandUsePlanPanel'
import LandUseRegulationPanel from './LandUseRegulationPanel'
import {QueryState, QueryStatusTag} from './QueryState'

interface LandInfoCollapseProps {
  address: Address
}

// 행위제한정보 조회의 처음 행위명. 행위명은 정확히 같아야 결과가 오므로 실제로 있는 이름으로 둔다.
const DEFAULT_LAND_USE_NM = '다세대주택'
const WAITING_PLANS = '토지이용계획 조회가 끝나면 조회합니다'

/** 주소를 고르면 PNU로 토지 정보를 모두 자동 조회해 항목별로 접어 보여 준다. */
const LandInfoCollapse: FunctionComponent<LandInfoCollapseProps> = ({
  address,
}) => {
  const {pnu} = address
  const [landUseNm, setLandUseNm] = useState(DEFAULT_LAND_USE_NM)

  const characteristic = useLandCharacteristicQuery(pnu)
  const register = useLandRegisterQuery(pnu)
  const {plans, areaCd, ucodeList} = useRegulationTarget(pnu)
  const laws = useLandUseLawsQuery(areaCd, ucodeList)
  const regulations = useLandUseRegulationsQuery(areaCd, ucodeList, landUseNm)

  // 걸린 지역지구가 없으면 규제 조회를 하지 않는다.
  const noPlans = plans.data?.length === 0
  const regulationWaiting = noPlans
    ? '걸린 용도지역·지구가 없습니다'
    : WAITING_PLANS

  return (
    <Collapse
      items={[
        {
          key: 'address',
          label: '주소',
          extra: (
            <Tag color={pnu ? 'success' : 'error'}>
              {pnu ? '완료' : 'PNU 없음'}
            </Tag>
          ),
          children: <AddressPanel address={address} />,
        },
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
          key: 'register',
          label: '토지임야목록',
          extra: <QueryStatusTag query={register} />,
          children: (
            <QueryState query={register}>
              {(data) => <LandRegisterPanel data={data} />}
            </QueryState>
          ),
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
              count={regulations.data?.length}
            />
          ),
          children: (
            <div className='flex flex-col gap-3'>
              <LandUseActivitySelect
                value={landUseNm}
                onChange={setLandUseNm}
              />
              <QueryState
                query={regulations}
                waiting={regulationWaiting}
                isEmpty={(data) => data.length === 0}
              >
                {(data) => <LandUseRegulationPanel data={data} />}
              </QueryState>
            </div>
          ),
        },
      ]}
    />
  )
}

export default LandInfoCollapse
