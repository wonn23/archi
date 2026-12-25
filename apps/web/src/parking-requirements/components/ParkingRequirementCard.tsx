import type {ParkingRequirement, ParkingRequirementQuery} from '@archi/types'
import {Alert, Card, Empty, Spin, Table, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import {roundNumber} from '@/lib/roundNumber'
import CalculationNotes from '@/parking-requirements/components/CalculationNotes'
import {calculationText, spacesText} from '@/parking-requirements/parkingFormat'
import {useParkingRequirementQuery} from '@/parking-requirements/parkingRequirement.queries'

interface ParkingRequirementCardProps {
  query: ParkingRequirementQuery | null
  /** 입력값이 모자라 조회할 수 없으면 그 안내 */
  waiting?: string
}

const Summary: FunctionComponent<{data: ParkingRequirement}> = ({data}) => {
  const {
    status,
    minSpaces,
    basisLevel,
    jurisdiction,
    evidence,
    reasons,
    buildingUse,
    facilityAreaSqm,
  } = data
  // 조례와 시행령 모두 산출하지 못했으면 표에 볼 값이 없으므로 이유만 안내한다.
  const isCalculated = evidence.some(({spaces}) => spaces !== null)
  return (
    <div className='flex flex-col gap-3'>
      <div className='flex flex-wrap items-baseline gap-2'>
        {minSpaces !== null && (
          <>
            <span className='metric-value'>{spacesText(minSpaces)}</span>
            <span className='body-copy'>
              {status === '확정' ? '필요' : '예상'} (
              {jurisdiction ? `${jurisdiction} 조례` : '시행령 참고값'})
            </span>
          </>
        )}
        <ReviewStatusChip
          status={status === '확정' ? '한도 산출' : '확인 필요'}
        />
        <Typography.Text type='secondary'>
          {buildingUse} · 시설면적 {roundNumber(facilityAreaSqm)}㎡
        </Typography.Text>
      </div>
      {isCalculated && (
        <>
          <Table
            scroll={{x: 460}}
            size='small'
            pagination={false}
            rowKey='ruleId'
            dataSource={evidence}
            columns={[
              {
                title: '기준',
                render: (_, {authorityLevel, jurisdiction: area}, index) => (
                  <>
                    {authorityLevel === '조례'
                      ? `${area} 조례`
                      : '주차장법 시행령'}
                    {index === 0 && basisLevel !== null && (
                      <Tag color='blue' className='ml-2'>
                        적용
                      </Tag>
                    )}
                  </>
                ),
              },
              {
                title: '산정식',
                render: (_, {calculation, rawSpaces}) =>
                  calculation ? calculationText(calculation, rawSpaces) : '-',
              },
              {
                title: '대수',
                align: 'right',
                render: (_, {spaces}) => <b>{spacesText(spaces)}</b>,
              },
            ]}
          />
          <CalculationNotes />
        </>
      )}
      {reasons.length > 0 && (
        <Alert
          type='warning'
          showIcon
          title={
            <ul className='m-0 list-none p-0'>
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          }
        />
      )}
    </div>
  )
}

/** 입력 카드의 용도·면적으로 바로 산정한 주차대수. 근거 원문은 상세 조회 결과에서 본다. */
const ParkingRequirementCard: FunctionComponent<
  ParkingRequirementCardProps
> = ({query, waiting}) => {
  const requirement = useParkingRequirementQuery(query)
  const {data, error, isFetching} = requirement
  return (
    <Card title='주차대수 산정'>
      {waiting && (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={waiting} />
      )}
      {isFetching && <Spin />}
      {error && !isFetching && (
        <Alert type='error' showIcon title={error.message} />
      )}
      {data && !isFetching && <Summary data={data} />}
    </Card>
  )
}

export default ParkingRequirementCard
