import styles from './RuleSetReview.module.css'
import {Button, Checkbox, Input} from 'antd'
import {RuleRowContent} from '@/rule-list/components/RuleRowContent'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import type {Decision, Entry} from '@/rule-sets/reviewBatch'
import {ReviewEvidence, ReviewHistory} from './ReviewEvidence'
import RuleSetStatusChip from './RuleSetStatusChip'

interface Props {
  entry: Entry
  selected: boolean
  active: boolean
  busy: boolean
  reviewKey: string
  keyVersion: number
  draft: string
  onNote: (value: string) => void
  onFocusRow: () => void
  onToggle: () => void
  onDecision: (status: Decision) => void
}

const ComparisonRow = (props: Props) => {
  const {
    entry,
    selected,
    active,
    busy,
    reviewKey,
    keyVersion,
    draft,
    onNote,
    onFocusRow,
    onToggle,
    onDecision,
  } = props
  const {row, set, blocked, readOnly, canApprove} = entry
  const {id, category, review, uses, zones, notes, sourceArticle} = row
  const {type, basis} = set
  const confirmed = review?.status === '확인'
  const title = [category, ...uses, ...zones].join(' · ')
  const actionDisabled = busy || !draft.trim()
  return (
    <article
      className={styles.comparisonRow}
      aria-label={sourceArticle + ' ' + title}
      data-selected={selected}
      data-active={active}
      onFocus={onFocusRow}
      onClick={onFocusRow}
    >
      <div className={`${styles.comparisonSource} min-w-0 p-3`}>
        <ReviewEvidence row={row} basis={basis} compact />
      </div>
      <div className='min-w-0 p-3 flex flex-col gap-2'>
        <div className='flex items-center gap-2 flex-wrap'>
          <Checkbox
            checked={selected}
            disabled={!canApprove || busy || !!draft.trim()}
            aria-label={sourceArticle + ' ' + title + ' 원문 일치 선택'}
            onChange={onToggle}
          >
            <strong>
              {type === '건폐율용적률'
                ? zones.join(', ') || category
                : category}
            </strong>
          </Checkbox>
          {review && <RuleSetStatusChip status={review.status} />}
          <span className='secondary caption'>규칙 {id}</span>
        </div>
        <RuleRowContent
          row={row}
          compactLimit={type === '건폐율용적률' && !notes.length}
        />
        {blocked && (
          <div className={styles.comparisonWarning}>일치 처리 제한 · {blocked}</div>
        )}
        {readOnly && <span className='secondary'>읽기 전용</span>}
        {review?.checkedBy && (
          <div className='secondary'>
            {review.checkedBy}{' '}
            {review.checkedAt && toSeoulDateTime(review.checkedAt)} ·{' '}
            {review.reason}
          </div>
        )}
        <details>
          <summary>
            {confirmed ? '확인 취소' : '수정 필요 · 판단 보류'} · 검수 이력
            {draft && ' (작성 중)'}
          </summary>
          <div className='flex flex-col gap-2 pt-2'>
            {!readOnly && (
              <>
                <label htmlFor={'reason-' + id}>처리 사유 (필수)</label>
                <Input.TextArea
                  id={'reason-' + id}
                  disabled={busy}
                  value={draft}
                  maxLength={1000}
                  onChange={(event) => onNote(event.target.value)}
                  rows={2}
                />
                {canApprove && !!draft.trim() && (
                  <span>사유를 작성한 규칙은 선택 승인에서 제외됩니다.</span>
                )}
                <div className='flex flex-wrap gap-2'>
                  {confirmed ? (
                    <Button
                      disabled={actionDisabled}
                      onClick={() => onDecision('초안')}
                    >
                      확인 취소
                    </Button>
                  ) : (
                    <>
                      <Button
                        disabled={
                          actionDisabled || review?.status === '수정필요'
                        }
                        onClick={() => onDecision('수정필요')}
                      >
                        수정 필요
                      </Button>
                      <Button
                        disabled={
                          actionDisabled || review?.status === '판단보류'
                        }
                        onClick={() => onDecision('판단보류')}
                      >
                        판단 보류
                      </Button>
                    </>
                  )}
                </div>
              </>
            )}
            <ReviewHistory
              key={id + ':' + keyVersion}
              id={id}
              reviewKey={reviewKey}
            />
            {!reviewKey && (
              <span className='secondary'>
                하단 검수자 설정에서 검수 키를 입력하면 이력을 볼 수 있습니다.
              </span>
            )}
          </div>
        </details>
      </div>
    </article>
  )
}
export default ComparisonRow
