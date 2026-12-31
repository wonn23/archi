import type {RuleRow, RuleSetDetail} from '@archi/types'
import {Link} from 'react-router'
import {ruleSetDetailPath} from '@/admin/adminRoutes'
import {App, Button, Collapse} from 'antd'
import ReviewerInput from '@/admin/ReviewerInput'
import {useReviewerStore} from '@/admin/reviewer.store'
import ArchiAlert from '@/components/ArchiAlert'
import LawText from '@/land/components/LawText'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import {clauseLabel} from '@/regulation-limits/clauseFilters'
import {formatArticle} from '@/regulation-limits/lawLink'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import {
  RevisionChip,
  RuleRowContent,
} from '@/rule-list/components/RuleRowContent'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import {useChangeRuleSetStatusMutation} from '@/rule-sets/ruleSets.queries'
import RuleSetStatusChip from './RuleSetStatusChip'

const RuleCompare = ({row}: {row: RuleRow}) => {
  const {
    category,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    sourceText,
    authorityLevel,
    promulgationNo,
    revisionNote,
  } = row
  return (
    <li className='separated flex min-w-0 flex-col gap-2 py-4 first:pt-0'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='strong'>{clauseLabel(category)}</span>
        <LawArticleLink
          title={sourceTitle}
          article={sourceArticle}
          isOrdinance={authorityLevel === '조례'}
          promulgationNo={promulgationNo}
          sourceUrl={sourceUrl}
          hideTitle
        />
        {revisionNote !== null && <RevisionChip />}
      </div>
      <RuleRowContent row={row} />
      <div className='surface p-3'>
        <div className='secondary strong mb-1'>원문 발췌</div>
        <LawText text={sourceText || '저장된 발췌문이 없습니다.'} />
      </div>
    </li>
  )
}

/** 개별 검수가 꺼진 환경에서 규칙으로 옮긴 값과 원문을 대조하고 묶음 전체를 확인 처리한다. */
const RuleSetBundleReview = ({
  ruleSet,
  partial = false,
}: {
  ruleSet: RuleSetDetail
  partial?: boolean
}) => {
  const {
    id,
    type,
    jurisdiction,
    status,
    ruleCount,
    checkedBy,
    checkedAt,
    note,
    basis,
    rules,
  } = ruleSet
  const {message} = App.useApp()
  const reviewer = useReviewerStore(({name}) => name.trim())
  const {mutate, isPending, error} = useChangeRuleSetStatusMutation(id)
  const isChecked = status === '확인'
  const isReviewable = isChecked || status === '초안'
  const revised = rules.filter(({revisionNote}) => revisionNote !== null)
  const hiddenCount = ruleCount - rules.length
  const next = isChecked ? '초안' : '확인'
  const handleChange = () =>
    mutate(
      {status: next, checkedBy: reviewer},
      {
        onSuccess: () =>
          message.success(
            isChecked ? '초안으로 되돌렸습니다.' : '확인으로 처리했습니다.',
          ),
      },
    )
  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-5'>
      <section>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
          <span className='secondary'>{jurisdiction}</span>
          <RuleSetStatusChip status={status} />
        </div>
        <h2 className='section-title strong m-0'>
          {ruleSetLabel(type)}{' '}
          <span className='accent'>{ruleCount.toLocaleString('ko-KR')}건</span>
        </h2>
        {isChecked && checkedAt && (
          <div className='secondary mt-1'>
            {checkedBy} · {toSeoulDateTime(checkedAt)} 확인
          </div>
        )}
        {note && (
          <div className='secondary caption mt-2 whitespace-pre-wrap'>
            {note}
          </div>
        )}
      </section>
      {revised.length > 0 && (
        <ArchiAlert
          type='warning'
          title={`근거 조문이 바뀐 규칙 ${revised.length}건`}
          description='확인으로 처리해도 이 규칙의 검토 결과는 계속 ‘확인 필요’로 나옵니다. 법령 개정 화면에서 처리하세요.'
        />
      )}
      {hiddenCount > 0 && (
        <ArchiAlert
          type='info'
          title={`표시하지 않은 규칙 ${hiddenCount}건`}
          description='내용이 같은 규칙이거나 아직 시행된 근거가 없는 규칙입니다.'
        />
      )}
      {partial && (
        <Link to={ruleSetDetailPath(id)}>
          다른 조례·법령을 포함한 묶음 전체를 열어 확인하기
        </Link>
      )}
      {!partial && isReviewable && (
        <section className='review-body flex flex-col gap-3 p-3 min-[841px]:p-4'>
          <ReviewerInput id='rule-set-reviewer' />
          {error && (
            <ArchiAlert
              type='error'
              title='처리하지 못했습니다'
              description={error.message}
            />
          )}
          <Button
            type={isChecked ? 'default' : 'primary'}
            className='min-h-11'
            disabled={!reviewer}
            loading={isPending}
            onClick={handleChange}
          >
            {isChecked
              ? '초안으로 되돌리기'
              : `원문과 대조함 · ${ruleCount.toLocaleString('ko-KR')}건 모두 확인`}
          </Button>
        </section>
      )}
      <section className='min-w-0'>
        <h3 className='section-title strong m-0 mb-2'>근거 조문 전체</h3>
        <Collapse
          ghost
          expandIconPlacement='end'
          classNames={{header: 'review-header', body: 'min-w-0 px-0 py-3'}}
          items={basis.map(({id: textId, sourceTitle, article, text}) => ({
            key: textId,
            label: `${sourceTitle} ${formatArticle(article)}`,
            children: <LawText text={text} />,
          }))}
        />
      </section>
      <section className='min-w-0'>
        <h3 className='section-title strong m-0 mb-3'>규칙과 원문 대조</h3>
        <ul className='m-0 list-none p-0'>
          {rules.map((row) => (
            <RuleCompare key={row.id} row={row} />
          ))}
        </ul>
      </section>
    </div>
  )
}

export default RuleSetBundleReview
