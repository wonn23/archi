import type {
  Address,
  RegulationLimitMetric,
  RegulationLimitsQuery,
} from '@archi/types'
import {Card, Descriptions, Empty, Flex, Spin, Tag} from 'antd'
import type {FunctionComponent} from 'react'
import {formatNumber, orDash} from '@/land/landFormat'
import {
  useLandCharacteristicQuery,
  useLandUsePlansQuery,
} from '@/land/land.queries'
import {roundNumber} from '@/lib/roundNumber'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import {metricLimitText, zoneNames} from '@/regulation-limits/regulationReview'
import ExcelDownloadButton from './ExcelDownloadButton'

interface LandSummaryProps {
  address: Address
  /** Excel에 담을 행위제한정보의 토지이용행위명. */
  landUseNm: string
  /** 건폐율·용적률 한도 조회. 상세 조회와 같은 요청이라 결과를 함께 쓴다. */
  limitsQuery: RegulationLimitsQuery | null
}

/** 고른 대지의 주소, 대지의 규제, 기존 건물을 나란히 요약한다. 상세 조회와 같은 조회 결과를 쓴다. */
const LandSummary: FunctionComponent<LandSummaryProps> = ({
  address,
  landUseNm,
  limitsQuery,
}) => {
  const characteristic = useLandCharacteristicQuery(address.pnu)
  const plans = useLandUsePlansQuery(address.pnu)
  const limits = useRegulationLimitsQuery(limitsQuery)
  const land = characteristic.data
  const zones = limits.data ? zoneNames(limits.data) : []

  const limitText = (name: RegulationLimitMetric) => {
    if (limits.isLoading) return <Spin size='small' />
    const metric = limits.data?.metrics.find((item) => item.metric === name)
    if (!metric) return '-'
    const {maxAreaSqm} = metric
    const area = maxAreaSqm === null ? '' : ` = ${roundNumber(maxAreaSqm)}㎡`
    return `${metricLimitText(metric)}${area}`
  }

  const siteAreaText = () => {
    if (limits.data?.siteAreaSqm) {
      const {siteAreaSqm, siteAreaSource} = limits.data
      return `${roundNumber(siteAreaSqm)}㎡ (${siteAreaSource})`
    }
    return land ? formatNumber(land.lndpclAr, '㎡') : '-'
  }

  return (
    <div className='flex flex-col gap-4'>
      <Flex justify='space-between' align='center'>
        <div className='flex flex-col gap-1'>
          <div className='text-xl font-semibold text-gray-900'>
            {address.roadAddress || address.jibunAddress}
          </div>
          <div className='flex flex-wrap items-center gap-2 text-sm text-gray-500'>
            {address.roadAddress && <span>{address.jibunAddress}</span>}
            <Tag color={address.pnu ? 'blue' : 'error'}>
              PNU {address.pnu ?? '확인할 수 없음'}
            </Tag>
          </div>
        </div>
        <ExcelDownloadButton address={address} landUseNm={landUseNm} />
      </Flex>
      <div className='grid gap-4 md:grid-cols-2'>
        <Card size='small' title='대지' loading={characteristic.isLoading}>
          <Descriptions
            size='small'
            column={1}
            items={[
              {label: '대지면적', children: siteAreaText()},
              {
                label: '용도지역',
                children: zones.join(', ') || orDash(land?.prposArea1Nm),
              },
              {label: '건폐율 한도', children: limitText('건폐율')},
              {label: '용적률 한도', children: limitText('용적률')},
              {label: '지목', children: orDash(land?.lndcgrCodeNm)},
              {label: '도로접면', children: orDash(land?.roadSideCodeNm)},
              {
                label: '공시지가',
                children: land ? formatNumber(land.pblntfPclnd, '원/㎡') : '-',
              },
              {
                label: '걸린 용도지역·지구',
                children: plans.data ? `${plans.data.length}건` : '-',
              },
            ]}
          />
        </Card>
        <Card size='small' title='기존 건물' extra={<Tag>준비 중</Tag>}>
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description='건축물대장을 아직 조회하지 않습니다. 기존 건물이 있는지 직접 확인해 주세요.'
          />
        </Card>
      </div>
    </div>
  )
}

export default LandSummary
