import type {ReviewItem, ReviewJudgment, ReviewSource} from '@archi/types'
import {Alert, Card, Collapse, Tag, Typography} from 'antd'
import type {FunctionComponent, ReactNode} from 'react'
import ArticleText from '@/regulation-limits/components/ArticleText'
import {formatArticle} from '@/regulation-limits/lawLink'
import ReviewApplicabilityTag from './ReviewApplicabilityTag'

const Section: FunctionComponent<{title: string; children: ReactNode}> = ({
  title,
  children,
}) => (
  <section className='flex flex-col gap-2'>
    <div className='text-sm font-semibold text-gray-900'>{title}</div>
    {children}
  </section>
)

const TextList: FunctionComponent<{items: string[]}> = ({items}) => (
  // antd reset.css의 ul 아래 여백이 tailwind보다 우선하므로 !로 지운다.
  <ul className='!m-0 list-disc pl-5'>
    {items.map((item) => (
      <li key={item} className='whitespace-pre-wrap'>
        {item}
      </li>
    ))}
  </ul>
)

/** 질문 하나와 경우별 결과. 어느 쪽도 추천하지 않도록 모두 같은 모양으로 나란히 둔다. */
const JudgmentCard: FunctionComponent<{judgment: ReviewJudgment}> = ({
  judgment,
}) => {
  const {question, cases, reference} = judgment
  return (
    <Card size='small' title={question}>
      <div className='flex flex-col gap-2'>
        <div className='grid grid-cols-1 gap-2 md:grid-cols-2'>
          {cases.map(({label, applicability, result}) => (
            <div
              key={label}
              className='flex flex-col gap-1 rounded border border-solid border-gray-200 p-3'
            >
              <div className='flex items-start justify-between gap-2'>
                <span className='font-medium'>{label}</span>
                <ReviewApplicabilityTag applicability={applicability} />
              </div>
              <span className='text-sm'>{result}</span>
            </div>
          ))}
        </div>
        {reference && (
          <Typography.Text type='secondary' className='text-xs'>
            참고: {reference}
          </Typography.Text>
        )}
      </div>
    </Card>
  )
}

/** 법령 하나의 기준 요약과 원문. */
const SourceCard: FunctionComponent<{source: ReviewSource}> = ({source}) => {
  const {
    authorityLevel,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    effectiveFrom,
    summary,
    sourceText,
    verificationStatus,
  } = source
  return (
    <Card
      size='small'
      title={
        <div className='flex flex-wrap items-center gap-2'>
          <Tag className='m-0'>{authorityLevel}</Tag>
          {/* 이름이 같은 조례가 있어 이름으로 주소를 만들지 않고 저장된 원문 주소를 쓴다. */}
          <Typography.Link href={sourceUrl} target='_blank' rel='noreferrer'>
            {sourceTitle} {formatArticle(sourceArticle)}
          </Typography.Link>
          <Typography.Text type='secondary' className='text-xs'>
            시행 {effectiveFrom}
          </Typography.Text>
        </div>
      }
      extra={
        verificationStatus !== '승인' && (
          <Tag className='m-0'>실무자 승인 전</Tag>
        )
      }
    >
      <div className='flex flex-col gap-2'>
        {summary.length > 0 && <TextList items={summary} />}
        <Collapse
          size='small'
          items={[
            {
              key: 'text',
              label: '조문 원문',
              children: <ArticleText text={sourceText} />,
            },
          ]}
        />
      </div>
    </Card>
  )
}

/** 검토 항목의 펼친 내용. 모든 검토 항목이 같은 순서로 보인다. */
const ReviewItemPanel: FunctionComponent<{item: ReviewItem}> = ({item}) => {
  const {
    conclusions,
    calculation,
    judgments,
    reasons,
    legalBasis,
    districtPlan,
    notices,
  } = item
  return (
    <div className='flex flex-col gap-5'>
      {conclusions.length > 0 && (
        <Section title='최종 기준'>
          <TextList items={conclusions} />
        </Section>
      )}
      {calculation && (
        <Section title='계산식'>
          <Typography.Text strong>{calculation}</Typography.Text>
        </Section>
      )}
      {judgments.length > 0 && (
        <Section title='직접 판단할 것'>
          {judgments.map((judgment) => (
            <JudgmentCard key={judgment.question} judgment={judgment} />
          ))}
        </Section>
      )}
      {reasons.length > 0 && (
        <Section title='확인필요 사유'>
          <Alert type='warning' title={<TextList items={reasons} />} />
        </Section>
      )}
      {legalBasis.length > 0 && (
        <Section title='법적기준'>
          {legalBasis.map((source) => (
            <SourceCard
              key={`${source.sourceTitle} ${source.sourceArticle}`}
              source={source}
            />
          ))}
        </Section>
      )}
      {districtPlan && (
        <Section title='지구단위계획'>
          <Alert type='info' title={districtPlan.message} />
        </Section>
      )}
      {notices.length > 0 && (
        <Section title='안내'>
          <TextList items={notices} />
        </Section>
      )}
    </div>
  )
}

export default ReviewItemPanel
