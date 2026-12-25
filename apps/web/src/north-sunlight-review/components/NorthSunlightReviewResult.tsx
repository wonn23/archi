import type {
  NorthSunlightApplicability,
  NorthSunlightEvidence,
  NorthSunlightReview,
} from '@archi/types'
import {Alert, Card, Descriptions, Tag, Typography} from 'antd'
import type {FunctionComponent} from 'react'
import EvidenceDrawer from '@/review/components/EvidenceDrawer'
import ReviewStatusChip from '@/review/components/ReviewStatusChip'
import type {ReviewStatus} from '@/review/reviewStatus'
import NorthSunlightVerdictTag from './NorthSunlightVerdictTag'

const KIND_LABEL: Record<string, string> = {
  한도: '이격 기준',
  조건부한도: '조건부 기준',
  적용제외: '적용 제외',
}

const APPLICABILITY: Record<NorthSunlightApplicability, ReviewStatus> = {
  APPLIES: '해당',
  NOT_APPLICABLE: '해당 없음',
  UNKNOWN: '확인 필요',
}

const STATUS_LABEL: Record<string, string> = {
  초안: '원문 대조 전',
  원문대조: '원문 대조',
  승인: '실무자 승인',
}

const meters = (value: string | null): string =>
  value === null ? '-' : `${value}m`

/** 근거 조문 카드 하나. */
const EvidenceCard: FunctionComponent<{
  evidence: NorthSunlightEvidence
  jurisdiction: string | null
}> = ({evidence, jurisdiction}) => {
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
        <div className='flex flex-wrap items-center gap-2 whitespace-normal'>
          <Tag>{KIND_LABEL[kind] ?? kind}</Tag>
          <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
            {ordinanceTitle} {article}
          </Typography.Link>
          <Typography.Text type='secondary'>
            시행 {effectiveFrom}
          </Typography.Text>
        </div>
      }
    >
      <div className='flex flex-col gap-2'>
        <div className='flex flex-wrap items-center gap-1'>
          <ReviewStatusChip status={APPLICABILITY[applicability]} />
          {obligation === '재량' && <Tag>재량</Tag>}
          <Tag>{STATUS_LABEL[verificationStatus] ?? verificationStatus}</Tag>
        </div>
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
        <Typography.Text type='secondary'>
          {applicabilityReason}
        </Typography.Text>
        <div>
          <EvidenceDrawer
            title={ordinanceTitle}
            article={article}
            url={sourceUrl}
            text={sourceText}
            effectiveFrom={effectiveFrom}
            jurisdiction={jurisdiction}
          />
        </div>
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
        column={{xs: 1, md: 2}}
        items={[
          {
            key: 'verdict',
            label: '판정',
            span: 'filled',
            children: (
              <div className='flex flex-wrap items-center gap-2'>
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
            span: 'filled',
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
          title='판정 사유'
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
        <EvidenceCard
          key={item.clauseId}
          evidence={item}
          jurisdiction={jurisdiction}
        />
      ))}
      {notices.length > 0 && (
        <Alert
          type='info'
          title='참고'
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
