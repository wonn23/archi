import type {
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationLimitStatus,
  RegulationZoneLimit,
} from '@archi/types'
import {Alert, Table, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'

interface RegulationLimitsPanelProps {
  data: RegulationLimits
}

const STATUS: Record<RegulationLimitStatus, {label: string; color: string}> = {
  CONFIRMED: {label: '확정', color: 'success'},
  NEEDS_REVIEW: {label: '검토필요', color: 'warning'},
  MANUAL_REVIEW: {label: '수동검토', color: 'error'},
  UNDETERMINABLE: {label: '판단불가', color: 'default'},
}

const METRIC: Record<RegulationLimitMetric, {label: string; area: string}> = {
  BUILDING_COVERAGE: {label: '건폐율', area: '건축면적 상한'},
  FLOOR_AREA_RATIO: {label: '용적률', area: '용적률 산정용 연면적 상한'},
}

export const RegulationStatusTag: FunctionComponent<{
  status: RegulationLimitStatus
}> = ({status}) => (
  <Tag color={STATUS[status].color}>{STATUS[status].label}</Tag>
)

const BasisList: FunctionComponent<{basis: RegulationLimitBasis[]}> = ({
  basis,
}) => (
  <div className='flex flex-col gap-1'>
    {basis.map((item) => (
      <div key={item.ruleId}>
        <Typography.Link href={item.sourceUrl} target='_blank' rel='noreferrer'>
          {item.sourceTitle} {item.sourceArticle}
        </Typography.Link>{' '}
        <Typography.Text type='secondary' className='text-xs'>
          {item.effectiveFrom} 시행 ·{' '}
          {item.minPercent ? `${item.minPercent}~` : ''}
          {item.maxPercent}%
          {item.verificationStatus !== 'APPROVED' && ' · 실무자 승인 전'}
        </Typography.Text>
      </div>
    ))}
  </div>
)

const limitText = (zone: RegulationZoneLimit): string => {
  if (zone.limitPercent === null) return '-'
  return `${zone.limitPercent}% 이하${zone.isReferenceOnly ? ' (참고)' : ''}`
}

/** 설계안 입력 전, 대지 정보만으로 산출한 건폐율·용적률 법정 한도와 근거 조문을 보여 준다. */
const RegulationLimitsPanel: FunctionComponent<RegulationLimitsPanelProps> = ({
  data,
}) => (
  <div className='flex flex-col gap-4'>
    <Typography.Text type='secondary' className='text-xs'>
      법규 기준일 {data.referenceDate} · 대지면적{' '}
      {data.siteAreaSqm ? `${data.siteAreaSqm}㎡` : '확인 못 함'} ·{' '}
      {data.engineVersion}
    </Typography.Text>
    {data.siteReasons.length > 0 && (
      <Alert
        type='warning'
        showIcon
        title='대지 전체 한도를 확정하지 못했습니다'
        description={
          <ul className='list-disc pl-4'>
            {data.siteReasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        }
      />
    )}
    {data.metrics.map((metric) => (
      <div key={metric.metric} className='flex flex-col gap-2'>
        <div className='flex items-center gap-2'>
          <span className='font-semibold'>{METRIC[metric.metric].label}</span>
          <span>
            {metric.limitPercent !== null
              ? `${metric.limitPercent}% 이하`
              : '대지 전체 한도 미확정'}
          </span>
          <RegulationStatusTag status={metric.status} />
          {metric.maxAreaSqm !== null && (
            <Typography.Text type='secondary'>
              {METRIC[metric.metric].area} {metric.maxAreaSqm}㎡
            </Typography.Text>
          )}
        </div>
        <Table<RegulationZoneLimit>
          size='small'
          pagination={false}
          rowKey='zoningDistrictName'
          dataSource={metric.zones}
          columns={[
            {title: '용도지역', dataIndex: 'zoningDistrictName'},
            {title: '법정 한도', render: (_, zone) => limitText(zone)},
            {
              title: '상태',
              dataIndex: 'status',
              render: (status: RegulationLimitStatus) => (
                <RegulationStatusTag status={status} />
              ),
            },
            {
              title: '근거',
              render: (_, zone) => (
                <div className='flex flex-col gap-1'>
                  <BasisList basis={zone.basis} />
                  {zone.reasons.map((reason) => (
                    <Typography.Text key={reason} type='warning'>
                      {reason}
                    </Typography.Text>
                  ))}
                </div>
              ),
            },
          ]}
        />
      </div>
    ))}
  </div>
)

export default RegulationLimitsPanel
