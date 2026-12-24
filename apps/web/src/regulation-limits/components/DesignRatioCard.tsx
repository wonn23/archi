import type {
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitsQuery,
} from '@archi/types'
import {Alert, Card, Spin, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {roundNumber} from '@/lib/roundNumber'
import {
  type DesignRatioVerdict,
  toDesignRatio,
} from '@/regulation-limits/designRatio'
import {useRegulationLimitsQuery} from '@/regulation-limits/regulationLimits.queries'
import {metricLimitText} from '@/regulation-limits/regulationReview'

interface DesignArea {
  metric: RegulationLimitMetric
  /** 건축면적 또는 용적률 산정용 연면적(㎡). 입력값이 모자라면 null */
  areaSqm: number | null
  /** 입력값이 모자라면 그 안내 */
  waiting?: string
}

interface DesignRatioCardProps {
  query: RegulationLimitsQuery | null
  areas: DesignArea[]
}

const VERDICT_COLOR: Record<DesignRatioVerdict, string> = {
  적합: 'success',
  부적합: 'error',
  확인필요: 'warning',
}

const RatioRow: FunctionComponent<{
  data: RegulationLimits
  area: DesignArea
}> = ({data, area}) => {
  const {metric, areaSqm, waiting} = area
  const limit = data.metrics.find((item) => item.metric === metric)
  const limitText = limit ? metricLimitText(limit) : '산출 못 함'
  const ratio = areaSqm === null ? null : toDesignRatio(data, metric, areaSqm)
  return (
    <div className='flex flex-col gap-1'>
      <div className='flex flex-wrap items-baseline gap-2'>
        <span className='font-medium text-gray-900'>{metric}</span>
        {ratio && ratio.percent !== null && (
          <span className='text-2xl font-bold text-blue-600'>
            {roundNumber(String(ratio.percent))}%
          </span>
        )}
        {ratio && (
          <Tag color={VERDICT_COLOR[ratio.verdict]}>{ratio.verdict}</Tag>
        )}
        <Typography.Text type='secondary'>법정: {limitText}</Typography.Text>
      </div>
      {ratio && ratio.siteAreaSqm !== null && (
        <Typography.Text type='secondary' className='text-xs'>
          {roundNumber(String(ratio.areaSqm))}㎡ ÷ 대지{' '}
          {roundNumber(String(ratio.siteAreaSqm))}㎡
        </Typography.Text>
      )}
      {ratio?.verdict === '확인필요' && (
        <Typography.Text type='warning' className='text-xs'>
          대지 전체에 적용할 한도가 확정되지 않았습니다. 상세 조회 결과의 법정
          한도에서 사유를 확인하세요.
        </Typography.Text>
      )}
      {waiting && <Typography.Text type='secondary'>{waiting}</Typography.Text>}
    </div>
  )
}

/** 입력한 면적으로 계산한 건폐율·용적률과 법정 한도의 비교. 한도의 근거 조문은 상세 조회 결과에서 본다. */
const DesignRatioCard: FunctionComponent<DesignRatioCardProps> = ({
  query,
  areas,
}) => {
  const {data, error, isFetching} = useRegulationLimitsQuery(query)
  return (
    <Card title='건폐율·용적률 검토' size='small'>
      {isFetching && <Spin />}
      {error && !isFetching && (
        <Alert type='error' showIcon title={error.message} />
      )}
      {data && !isFetching && (
        <div className='grid gap-4 md:grid-cols-2'>
          {areas.map((area) => (
            <RatioRow key={area.metric} data={data} area={area} />
          ))}
        </div>
      )}
    </Card>
  )
}

export default DesignRatioCard
