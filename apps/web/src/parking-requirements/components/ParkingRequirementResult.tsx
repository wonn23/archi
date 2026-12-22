import type {ParkingRequirement, ParkingRequirementEvidence} from '@archi/types'
import {Alert, Card, Descriptions, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {roundNumber} from '@/lib/roundNumber'
import CalculationNotes from '@/parking-requirements/components/CalculationNotes'
import {calculationText, spacesText} from '@/parking-requirements/parkingFormat'

/** 근거로 쓴 별표의 한 호와 그 기준으로 계산한 대수. */
const EvidenceCard: FunctionComponent<{
  evidence: ParkingRequirementEvidence
  /** 최소 대수를 낸 기준인지. 아니면 비교용이다. */
  isBasis: boolean
}> = ({evidence, isBasis}) => {
  const {
    authorityLevel,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    facilityText,
    criteriaText,
    effectiveFrom,
    verificationStatus,
    spaces,
    rawSpaces,
    calculation,
  } = evidence
  return (
    <Card
      size='small'
      title={
        <div className='flex flex-wrap items-center gap-2'>
          <Tag>{authorityLevel}</Tag>
          <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
            {sourceTitle} {sourceArticle}
          </Typography.Link>
          <Typography.Text type='secondary' className='text-xs'>
            시행 {effectiveFrom}
          </Typography.Text>
        </div>
      }
      extra={
        <div className='flex gap-1'>
          <Tag color={isBasis ? 'blue' : 'default'}>
            {isBasis ? '적용' : '비교'}
          </Tag>
          {verificationStatus !== '승인' && <Tag>실무자 승인 전</Tag>}
        </div>
      }
    >
      <div className='flex flex-col gap-1'>
        <Typography.Text strong>
          {calculation
            ? calculationText(calculation, rawSpaces)
            : spacesText(spaces)}
        </Typography.Text>
        <Typography.Text
          type='secondary'
          className='text-xs whitespace-pre-wrap'
        >
          {facilityText}
          {'\n'}
          {criteriaText}
        </Typography.Text>
      </div>
    </Card>
  )
}

/** 부설주차장 산출 결과: 최소 대수·계산식 요약, 확인필요 사유, 근거 별표, 참고 안내. */
const ParkingRequirementResult: FunctionComponent<{
  data: ParkingRequirement
}> = ({data}) => {
  const {
    status,
    minSpaces,
    rawSpaces,
    calculation,
    basisLevel,
    jurisdiction,
    buildingUse,
    facilityAreaSqm,
    referenceDate,
    evidence,
    reasons,
    notices,
  } = data
  return (
    <div className='flex flex-col gap-3'>
      <Descriptions
        size='small'
        bordered
        column={2}
        items={[
          {
            key: 'spaces',
            label: '최소 대수',
            span: 2,
            children: (
              <div className='flex items-center gap-2'>
                <span className='text-lg font-semibold'>
                  {spacesText(minSpaces)}
                </span>
                <Tag color={status === '확정' ? 'success' : 'warning'}>
                  {status}
                </Tag>
                {basisLevel === '시행령' && (
                  <Typography.Text type='warning' className='text-xs'>
                    시행령 기준 참고값(조례 확인 필요)
                  </Typography.Text>
                )}
              </div>
            ),
          },
          {
            key: 'calculation',
            label: '산정식',
            span: 2,
            children: calculation
              ? calculationText(calculation, rawSpaces)
              : '-',
          },
          {key: 'use', label: '용도', children: buildingUse},
          {
            key: 'area',
            label: '시설면적',
            children: `${roundNumber(facilityAreaSqm)}㎡`,
          },
          {
            key: 'jurisdiction',
            label: '관할 조례',
            children: jurisdiction ?? '없음',
          },
          {key: 'date', label: '법규 기준일', children: referenceDate},
        ]}
      />
      <CalculationNotes />
      {reasons.length > 0 && (
        <Alert
          type='warning'
          showIcon
          title='확인이 필요한 사유'
          description={
            <ul className='m-0 pl-5'>
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          }
        />
      )}
      {evidence.map((item, index) => (
        <EvidenceCard
          key={item.ruleId}
          evidence={item}
          isBasis={index === 0 && basisLevel !== null}
        />
      ))}
      {notices.map((notice) => (
        <Alert key={notice} type='info' showIcon title={notice} />
      ))}
    </div>
  )
}

export default ParkingRequirementResult
