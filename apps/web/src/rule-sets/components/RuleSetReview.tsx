import type {RuleSetDetail, IndividualReviewChange, RuleRow} from '@archi/types'
import {App, Button, Checkbox, Input, Select} from 'antd'
import {useEffect, useRef, useState} from 'react'
import {useQueryClient} from '@tanstack/react-query'
import ReviewerInput from '@/admin/ReviewerInput'
import {useReviewerStore} from '@/admin/reviewer.store'
import ArchiAlert from '@/components/ArchiAlert'
import {ApiError} from '@/lib/api'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import {RuleRowContent} from '@/rule-list/components/RuleRowContent'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import {
  compareFields,
  progressText,
  reviewLabels,
  reviewMatches,
  isPendingReview,
  savedPosition,
  rememberPosition,
} from '@/rule-sets/individualReview'
import {useChangeIndividualReviewMutation} from '@/rule-sets/ruleSets.queries'
import RuleSetStatusChip from './RuleSetStatusChip'
import {ReviewEvidence, ReviewHistory} from './ReviewEvidence'

const focusHeading = (id: string) =>
  requestAnimationFrame(() => {
    const heading = document.getElementById(id)
    heading?.focus({preventScroll: true})
    heading?.scrollIntoView({block: 'start'})
  })

const RuleSetReview = ({ruleSet}: {ruleSet: RuleSetDetail}) => {
  const {
    id,
    jurisdiction,
    type,
    note,
    basis,
    rules,
    excludedRules,
    ruleCount,
    status,
  } = ruleSet
  const {message} = App.useApp()
  const client = useQueryClient()
  const reviewer = useReviewerStore(({name}) => name.trim())
  const [reviewKey, setKey] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [draftReason, setDraftReason] = useState({ruleId: '', text: ''})
  const [matched, setMatched] = useState('')
  const [selected, setSelected] = useState(() => {
    const last = savedPosition(reviewer, id)
    return (
      rules.find((row) => row.id + ':' + row.review?.version === last) ??
      rules.find(isPendingReview)
    )?.id
  })
  const [keyVersion, setKeyVersion] = useState(0)
  const mutation = useChangeIndividualReviewMutation(reviewKey.trim())
  const {error, isPending} = mutation
  const conflict = error instanceof ApiError && error.status === 409
  const results = rules.filter((row) => reviewMatches(row, search, filter))
  const row = results.find((item) => item.id === selected) ?? results[0]
  const index = results.indexOf(row)
  const review = row?.review
  const reason = draftReason.ruleId === row?.id ? draftReason.text : ''
  const setReason = (text: string) =>
    setDraftReason({ruleId: row?.id ?? '', text})
  const identity =
    row?.id + ':' + review?.version + ':' + review?.token + ':' + reviewer
  const hidden = ruleCount - rules.length
  const request = useRef({body: '', requestId: ''})
  const locked = useRef(false)
  useEffect(() => {
    if (!row) return
    const timer = window.setTimeout(() => rememberPosition(reviewer, row), 350)
    const remember = () => rememberPosition(reviewer, row)
    window.addEventListener('pagehide', remember)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('pagehide', remember)
    }
  }, [row, reviewer])
  const reset = () => {
    setMatched('')
    setReason('')
    mutation.reset()
  }
  const select = (next?: RuleRow) => {
    reset()
    if (next) rememberPosition(reviewer, next)
    setSelected(next?.id)
    focusHeading(next ? 'review-rule' : 'review-list')
  }
  const blocked =
    review?.blockedReason ||
    row?.revisionNote ||
    (!row?.sourceText.trim() ||
    !review?.basisIds.length ||
    review.basisIds.some(
      (key) => !basis.find((entry) => entry.id === key)?.text.trim(),
    )
      ? '근거 원문이 부족합니다. 공식 원문과 판본을 확인한 뒤 다시 검토하세요.'
      : '')
  const checked = review?.status === '확인'
  const readOnly =
    !review ||
    review.status === '폐기' ||
    status === '폐기' ||
    status === '미수집'
  const disabled =
    readOnly || !reviewer || !reviewKey.trim() || isPending || conflict
  const save = (nextStatus: IndividualReviewChange['status']) => {
    if (!review || disabled || locked.current) return
    locked.current = true
    const {version, token} = review
    const draft = {
      version,
      token,
      status: nextStatus,
      reason: reason.trim(),
      checkedBy: reviewer,
    }
    const body = JSON.stringify([row.id, draft])
    const changed = request.current.body !== body
    if (changed) request.current = {body, requestId: crypto.randomUUID()}
    const following = [...results.slice(index + 1), ...results.slice(0, index)]
    const next =
      following.find(isPendingReview) ?? (filter ? following[0] : undefined)
    mutation.mutate(
      {id: row.id, change: {...draft, requestId: request.current.requestId}},
      {
        onSuccess: () => {
          void message.success(
            `규칙 ${row.id} · ${reviewLabels[nextStatus]} 저장 완료`,
          )
          const remains = reviewMatches(
            {...row, review: {...review, status: nextStatus}},
            search,
            filter,
          )
          select(next ?? (remains ? row : undefined))
        },
        onSettled: () => {
          locked.current = false
        },
      },
    )
  }
  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-4'>
      <header className='review-sticky flex flex-wrap justify-between items-center gap-2 py-2'>
        <div>
          <h2 className='section-title strong m-0'>
            {jurisdiction} · {ruleSetLabel(type)}
          </h2>
          <div aria-live='polite'>
            {progressText(ruleSet)} · 전체 {ruleCount}건
          </div>
          {row && (
            <div className='secondary'>
              시행 {row.effectiveFrom} · 공포 {row.promulgationNo || '미상'} ·
              검수자 {reviewer || '미입력'}
            </div>
          )}
        </div>
        <div className='flex flex-wrap gap-2'>
          <ReviewerInput id='rule-set-reviewer' disabled={isPending} />
          <div className='flex flex-col min-w-0 gap-1.5'>
            <label htmlFor='review-key' className='secondary strong'>
              검수 키
            </label>
            <Input.Password
              id='review-key'
              autoComplete='off'
              disabled={isPending}
              value={reviewKey}
              onChange={(e) => {
                setKey(e.target.value)
                setKeyVersion((value) => value + 1)
              }}
            />
          </div>
        </div>
      </header>
      <div className='secondary'>
        이름은 이 브라우저에 자동 저장하며 지우면 삭제됩니다. 개발용
        RULE_REVIEW_KEY는 상세 페이지를 나가면 지워집니다. 원문 확인은 대지 적용이나
        적합 판정과 별개입니다.
      </div>
      {hidden > 0 && (
        <details>
          <summary>표시하지 않은 규칙 {hidden}건</summary>
          {excludedRules?.map((item) => (
            <div key={item.id}>
              규칙 {item.id} · {item.reason}
            </div>
          )) ?? '제외 사유 미확인'}
        </details>
      )}
      {note && (
        <details>
          <summary>개발 메모</summary>
          {note}
        </details>
      )}
      <div className='grid min-w-0 grid-cols-1 gap-4 min-[1021px]:grid-cols-[250px_minmax(0,1fr)_minmax(0,1fr)]'>
        <section className='min-w-0 flex flex-col gap-2'>
          <h3
            id='review-list'
            tabIndex={-1}
            className='strong m-0 scroll-mt-36'
          >
            규칙 목록 · {results.length}건
          </h3>
          <label htmlFor='review-search'>조문·지역·용도·규칙 번호</label>
          <Input
            id='review-search'
            allowClear
            disabled={isPending}
            value={search}
            onChange={(e) => {
              reset()
              setSelected(undefined)
              setSearch(e.target.value)
            }}
          />
          <label htmlFor='review-status'>개별 상태</label>
          <Select
            id='review-status'
            disabled={isPending}
            value={filter}
            options={Object.entries({
              '': '전체',
              미검토: '미검토만 (초안·재검토)',
              ...reviewLabels,
            }).map(([value, label]) => ({value, label}))}
            onChange={(value) => {
              reset()
              setSelected(undefined)
              setFilter(value)
            }}
          />
          {row ? (
            <>
              <label htmlFor='review-select'>
                현재 {index + 1} / {results.length}
              </label>
              <Select
                id='review-select'
                disabled={isPending}
                value={row.id}
                options={results.map((item) => ({
                  value: item.id,
                  label: `${item.id} · ${item.sourceArticle} · ${item.zones[0] ?? item.uses[0] ?? item.category} · ${item.review ? reviewLabels[item.review.status] : '미분류'}`,
                }))}
                onChange={(value) =>
                  select(results.find((item) => item.id === value))
                }
              />
              <div className='max-[1021px]:hidden flex flex-col gap-2'>
                {results
                  .slice(Math.max(0, index - 2), index + 4)
                  .map((item) => (
                    <Button
                      key={item.id}
                      disabled={isPending}
                      type={item === row ? 'primary' : 'default'}
                      aria-current={item === row}
                      onClick={() => select(item)}
                    >
                      <span className='truncate'>
                        {item.id} ·{' '}
                        {item.zones[0] ?? item.uses[0] ?? item.category} ·{' '}
                        {item.review && reviewLabels[item.review.status]}
                      </span>
                    </Button>
                  ))}
              </div>
              <div className='flex flex-wrap gap-2 min-[1021px]:hidden'>
                <Button onClick={() => focusHeading('review-rule')}>
                  규칙으로
                </Button>
                <Button onClick={() => focusHeading('review-source')}>
                  원문으로
                </Button>
              </div>
            </>
          ) : (
            <span>표시할 규칙이 없습니다.</span>
          )}
        </section>
        {row && (
          <>
            <section className='flex min-w-0 flex-col gap-2'>
              <h3
                id='review-rule'
                tabIndex={-1}
                className='section-title strong m-0 scroll-mt-36'
              >
                규칙 {row.id} · {row.category}{' '}
                {review && <RuleSetStatusChip status={review.status} />}
              </h3>
              {review && (
                <div>
                  v{review.version} · {review.checkedBy || '처리 이력 미확인'}{' '}
                  {review.checkedAt && toSeoulDateTime(review.checkedAt)}{' '}
                  {review.reason}
                </div>
              )}
              <RuleRowContent row={row} />
              <ReviewHistory
                key={row.id + ':' + keyVersion}
                id={row.id}
                reviewKey={reviewKey.trim()}
              />
            </section>
            <ReviewEvidence row={row} basis={basis} />
          </>
        )}
      </div>
      {row && (
        <>
          {blocked && (
            <ArchiAlert
              type='warning'
              title='일치 처리 제한'
              description={blocked}
            />
          )}
          {!readOnly && (
            <div className='flex flex-col gap-2'>
              {!checked && (
                <Checkbox
                  disabled={!!blocked || isPending}
                  checked={matched === identity}
                  onChange={(event) =>
                    setMatched(event.target.checked ? identity : '')
                  }
                >
                  {compareFields[type]} 및 근거 판본과 단서를 직접 대조했습니다.
                </Checkbox>
              )}
              <label htmlFor='review-reason'>
                불일치 항목과 사유 (일치 외 필수)
              </label>
              <Input.TextArea
                id='review-reason'
                disabled={isPending}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                maxLength={1000}
                rows={2}
              />
            </div>
          )}
          {error && (
            <ArchiAlert
              type='error'
              title={
                conflict
                  ? '최신 판본을 다시 대조하세요'
                  : '저장 실패 · 같은 버튼으로 재시도하세요'
              }
              description={error.message}
              action={
                conflict ? (
                  <Button
                    onClick={async () => {
                      setMatched('')
                      await client.invalidateQueries()
                      mutation.reset()
                    }}
                  >
                    최신 내용 조회
                  </Button>
                ) : undefined
              }
            />
          )}
          <footer className='review-sticky review-bottom flex flex-wrap gap-2 py-2'>
            <Button
              disabled={isPending || index < 1}
              onClick={() => select(results[index - 1])}
            >
              이전
            </Button>
            <Button
              disabled={isPending || index >= results.length - 1}
              onClick={() => select(results[index + 1])}
            >
              다음
            </Button>
            {!readOnly &&
              (checked ? (
                <Button
                  disabled={disabled || !reason.trim()}
                  onClick={() => save('초안')}
                >
                  확인 취소
                </Button>
              ) : (
                <>
                  <Button
                    disabled={
                      disabled ||
                      !reason.trim() ||
                      review?.status === '판단보류'
                    }
                    onClick={() => save('판단보류')}
                  >
                    판단 보류
                  </Button>
                  <Button
                    disabled={
                      disabled ||
                      !reason.trim() ||
                      review?.status === '수정필요'
                    }
                    onClick={() => save('수정필요')}
                  >
                    수정 필요
                  </Button>
                  <Button
                    type='primary'
                    disabled={disabled || !!blocked || matched !== identity}
                    onClick={() => save('확인')}
                  >
                    일치 후 다음
                  </Button>
                </>
              ))}
            <span role='status' className='secondary self-center'>
              {isPending
                ? '저장 중'
                : readOnly
                  ? '읽기 전용'
                  : !reviewer || !reviewKey.trim()
                    ? '이름과 검수 키를 입력하세요.'
                    : reason || matched === identity
                      ? '저장 전'
                      : ''}
            </span>
          </footer>
        </>
      )}
    </div>
  )
}
export default RuleSetReview
