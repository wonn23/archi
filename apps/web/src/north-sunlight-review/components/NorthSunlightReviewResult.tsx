import type {
  NorthSunlightApplicability,
  NorthSunlightEvidence,
  NorthSunlightReview,
} from '@archi/types'
import {Alert, Card, Descriptions, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import NorthSunlightVerdictTag from './NorthSunlightVerdictTag'

const KIND_LABEL: Record<string, string> = {
  LIMIT: '이격 기준',
  ALT_LIMIT: '조건부 기준',
  EXEMPT: '적용 제외',
}

const APPLICABILITY: Record<
  NorthSunlightApplicability,
  {label: string; color: string}
> = {
  APPLIES: {label: '적용', color: 'blue'},
  NOT_APPLICABLE: {label: '미적용', color: 'default'},
  UNKNOWN: {label: '확인 필요', color: 'warning'},
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: '원문 대조 전',
  SOURCE_CHECKED: '원문 대조',
  APPROVED: '실무자 승인',
}

const meters = (value: string | null): string =>
  value === null ? '-' : `${value}m`

/** 근거 조문 카드 하나. */
const EvidenceCard: FunctionComponent<{evidence: NorthSunlightEvidence}> = ({
  evidence,
}) => {
  const {
    kind,
    ordinanceTitle,
    article,
    effectiveFrom,
    sourceUrl,
    sourceText,
    verificationStatus,
    obligation,
    applicability,
    applicabilityReason,
    criteria,
    calculation,
  } = evidence
  return (
    <Card
      size='small'
      title={
        <div className='flex flex-wrap items-center gap-2'>
          <Tag>{KIND_LABEL[kind] ?? kind}</Tag>
          <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
            {ordinanceTitle} {article}
          </Typography.Link>
          <Typography.Text type='secondary' className='text-xs'>
            시행 {effectiveFrom}
          </Typography.Text>
        </div>
      }
      extra={
        <div className='flex gap-1'>
          <Tag color={APPLICABILITY[applicability].color}>
            {APPLICABILITY[applicability].label}
          </Tag>
          {obligation === 'MAY' && <Tag>재량</Tag>}
          <Tag>{STATUS_LABEL[verificationStatus] ?? verificationStatus}</Tag>
        </div>
      }
    >
      <div className='flex flex-col gap-2'>
        {criteria.length > 0 && (
          <ul className='m-0 pl-5'>
            {criteria.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        {calculation && (
          <Typography.Text strong>계산: {calculation}</Typography.Text>
        )}
        <Typography.Text type='secondary' className='text-xs'>
          {applicabilityReason}
        </Typography.Text>
        <Typography.Paragraph
          type='secondary'
          className='mb-0 whitespace-pre-wrap text-xs'
          ellipsis={{rows: 3, expandable: true, symbol: '원문 더 보기'}}
        >
          {sourceText}
        </Typography.Paragraph>
      </div>
    </Card>
  )
}

/** 정북 일조 판정 결과: 판정·수치 요약, 사유, 근거 조문, 참고 안내. */
const NorthSunlightReviewResult: FunctionComponent<{
  data: NorthSunlightReview
}> = ({data}) => {
  const {
    verdict,
    provisionalVerdict,
    referenceDate,
    jurisdiction,
    zoningDistricts,
    buildingHeightM,
    actualDistanceM,
    requiredDistanceM,
    maxHeightAtDistanceM,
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
            key: 'verdict',
            label: '판정',
            span: 2,
            children: (
              <div className='flex items-center gap-2'>
                <NorthSunlightVerdictTag verdict={verdict} />
                {provisionalVerdict && (
                  <>
                    <Typography.Text type='secondary'>잠정</Typography.Text>
                    <NorthSunlightVerdictTag verdict={provisionalVerdict} />
                  </>
                )}
              </div>
            ),
          },
          {key: 'jurisdiction', label: '관할', children: jurisdiction ?? '-'},
          {key: 'date', label: '기준일', children: referenceDate},
          {
            key: 'zones',
            label: '용도지역',
            span: 2,
            children: zoningDistricts.join(', ') || '-',
          },
          {
            key: 'height',
            label: '건축물 높이',
            children: meters(buildingHeightM),
          },
          {
            key: 'actual',
            label: '정북 이격(실제)',
            children: meters(actualDistanceM),
          },
          {
            key: 'required',
            label: '필요 이격',
            children: meters(requiredDistanceM),
          },
          {
            key: 'max',
            label: '이 거리의 최고 높이',
            children:
              maxHeightAtDistanceM === null
                ? '제한 없음'
                : meters(maxHeightAtDistanceM),
          },
        ]}
      />
      {reasons.length > 0 && (
        <Alert
          type='warning'
          showIcon
          message='판정 사유'
          description={
            <ul className='m-0 pl-5'>
              {reasons.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>
          }
        />
      )}
      {evidence.map((item) => (
        <EvidenceCard key={item.clauseId} evidence={item} />
      ))}
      {notices.length > 0 && (
        <Alert
          type='info'
          message='참고'
          description={
            <ul className='m-0 pl-5'>
              {notices.map((notice) => (
                <li key={notice}>{notice}</li>
              ))}
            </ul>
          }
        />
      )}
    </div>
  )
}

export default NorthSunlightReviewResult
