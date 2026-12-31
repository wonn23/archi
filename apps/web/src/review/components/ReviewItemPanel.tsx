import styles from './ReviewGroups.module.css'
import type {ReviewItem, ReviewJudgment, ReviewSource} from '@archi/types'
import {Card, Tag, Typography} from 'antd'
import type {FunctionComponent, ReactNode} from 'react'
import ArchiAlert from '@/components/ArchiAlert'
import DraftRulesAlert from './DraftRulesAlert'
import EvidenceDrawer from './EvidenceDrawer'
import SourceLinks from './SourceLinks'
import {spaceProvisions} from '@/regulation-limits/lawLink'
import ReviewApplicabilityTag from './ReviewApplicabilityTag'

const Section: FunctionComponent<{title: string; children: ReactNode}> = ({
  title,
  children,
}) => (
  <section className='flex flex-col gap-2'>
    <div className='strong body-copy'>{title}</div>
    {children}
  </section>
)

const TextList: FunctionComponent<{items: string[]}> = ({items}) => (
  <ul className='m-0 list-disc pl-5'>
    {items.map((item) => (
      <li key={item} className='whitespace-pre-wrap'>
        {spaceProvisions(item)}
      </li>
    ))}
  </ul>
)

const BuildingUseCases = ({judgment}: {judgment: ReviewJudgment}) => {
  const {question, cases, reference} = judgment
  const title = question.replace(/에서 어느 경우에 해당하는지$/, '')
  return (
    <section className={`surface ${styles.reviewEvidence} min-w-0 px-3 min-[841px]:px-4`}>
      <header className='flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 py-3'>
        <h4 className='evidence-title strong m-0'>{title}</h4>
        {reference && (
          <span className='caption secondary'>
            {spaceProvisions(reference)}
          </span>
        )}
      </header>
      <ul className='m-0 list-none p-0'>
        {cases.map(({label, applicability, result}) => (
          <li
            key={label}
            className={`${styles.useCase} grid items-start gap-x-3 gap-y-1.5 py-3`}
          >
            <ReviewApplicabilityTag applicability={applicability} />
            <div className='min-w-0'>
              <p className='strong m-0'>{spaceProvisions(result)}</p>
              {label && (
                <p className='secondary mt-1 mb-0'>{spaceProvisions(label)}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** 질문 하나와 경우별 결과. 어느 쪽도 추천하지 않도록 모두 같은 모양으로 나란히 둔다. */
const JudgmentCard: FunctionComponent<{judgment: ReviewJudgment}> = ({
  judgment,
}) => {
  const {question, cases, reference} = judgment
  return (
    <Card
      size='small'
      title={
        <div className='whitespace-normal'>{spaceProvisions(question)}</div>
      }
    >
      <div className='flex flex-col gap-2'>
        <div className='grid grid-cols-[repeat(auto-fit,minmax(min(100%,210px),1fr))] gap-2'>
          {cases.map(({label, applicability, result}) => (
            <div key={label} className='flex flex-col gap-1 surface p-3'>
              <div className='flex items-start justify-between gap-2'>
                <span className='strong'>{spaceProvisions(label)}</span>
                <ReviewApplicabilityTag applicability={applicability} />
              </div>
              <span>{spaceProvisions(result)}</span>
            </div>
          ))}
        </div>
        {reference && (
          <Typography.Text type='secondary'>
            참고: {spaceProvisions(reference)}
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
    jurisdiction,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    effectiveFrom,
    summary,
    sourceText,
    verificationStatus,
  } = source
  return (
    <article className={`surface ${styles.reviewEvidence} min-w-0 p-3 min-[841px]:p-4`}>
      <div className={`${styles.sourceLayout} grid items-start gap-x-4 gap-y-2`}>
        <div className='min-w-0'>
          <div className='caption secondary mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1'>
            <Tag className='m-0'>{authorityLevel}</Tag>
            {verificationStatus !== '승인' && (
              <Tag className='m-0'>
                {verificationStatus === '초안'
                  ? '원문 확인 전'
                  : '실무자 승인 전'}
              </Tag>
            )}
            <span>시행 {effectiveFrom}</span>
          </div>
          <div className='flex flex-wrap items-baseline gap-x-3'>
            <h4 className='evidence-title strong m-0'>{sourceTitle}</h4>
            <SourceLinks
              title={sourceTitle}
              article={sourceArticle}
              isOrdinance={authorityLevel === '조례'}
              sourceUrl={sourceUrl}
            />
          </div>
        </div>
        {summary.length > 0 && (
          <div className='secondary min-w-0'>
            <TextList items={summary} />
          </div>
        )}
        <EvidenceDrawer
          jurisdiction={jurisdiction}
          title={sourceTitle}
          article={sourceArticle}
          effectiveFrom={effectiveFrom}
          url={sourceUrl}
          text={sourceText}
          isOrdinance={authorityLevel === '조례'}
        />
      </div>
    </article>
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
    usesDraftRules,
  } = item
  const buildingUse = item.key === 'building-use'
  const Cases = buildingUse ? BuildingUseCases : JudgmentCard
  return (
    <div className='flex flex-col gap-5'>
      {usesDraftRules && <DraftRulesAlert />}
      {conclusions.length > 0 && (
        <Section title='검토 내용'>
          <TextList items={conclusions} />
        </Section>
      )}
      {calculation && (
        <Section title='계산식'>
          <Typography.Text strong>
            {spaceProvisions(calculation)}
          </Typography.Text>
        </Section>
      )}
      {judgments.length > 0 && (
        <Section
          title={buildingUse ? '용도지역별 검토 결과' : '직접 판단할 것'}
        >
          {judgments.map((judgment) => (
            <Cases key={judgment.question} judgment={judgment} />
          ))}
        </Section>
      )}
      {reasons.length > 0 && (
        <ArchiAlert
          type='warning'
          title='확인 필요 사유'
          description={reasons}
        />
      )}
      {legalBasis.length > 0 && (
        <Section title='근거 법령과 조례'>
          {legalBasis.map((source) => (
            <SourceCard
              key={`${source.sourceTitle} ${source.sourceArticle}`}
              source={source}
            />
          ))}
        </Section>
      )}
      {districtPlan && (
        <ArchiAlert
          type='info'
          title='지구단위계획'
          description={districtPlan.message}
        />
      )}
      {notices.length > 0 && (
        <ArchiAlert type='info' title='안내' description={notices} />
      )}
    </div>
  )
}

export default ReviewItemPanel
