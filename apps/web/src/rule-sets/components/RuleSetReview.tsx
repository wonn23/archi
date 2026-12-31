import styles from './RuleSetReview.module.css'
import type {RuleSetDetail} from '@archi/types'
import {Button, Input, Modal, Pagination, Select} from 'antd'
import {useEffect, useRef, useState} from 'react'
import {useQueryClient} from '@tanstack/react-query'
import ReviewerInput from '@/admin/ReviewerInput'
import {useReviewerStore} from '@/admin/reviewer.store'
import ArchiAlert from '@/components/ArchiAlert'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import {
  compareFields,
  reviewLabels,
  reviewMatches,
  isPendingReview,
  savedPosition,
  rememberPosition,
} from '@/rule-sets/individualReview'
import {
  useChangeIndividualReviewMutation,
  useRelatedRuleSets,
} from '@/rule-sets/ruleSets.queries'
import {
  makeRequest,
  reviewEntries,
  runReviews,
  type Decision,
  type Entry,
} from '@/rule-sets/reviewBatch'
import ComparisonRow from './ComparisonRow'

const size = 25
const RuleSetReview = ({
  ruleSet,
  source,
}: {
  ruleSet: RuleSetDetail
  source?: string
}) => {
  const {id, rules, ruleCount, excludedRules, note, jurisdiction, type} =
    ruleSet
  const {sets, incomplete, loading} = useRelatedRuleSets(ruleSet, source)
  const entries = reviewEntries(sets).filter(
    ({row}) => !source || row.sourceTitle === source,
  )
  const candidates = rules.filter(
    (row) => !source || row.sourceTitle === source,
  )
  const reviewer = useReviewerStore((state) => state.name.trim())
  const [reviewKey, setKey] = useState('')
  const [keyVersion, setKeyVersion] = useState(0)
  const client = useQueryClient()
  const mutation = useChangeIndividualReviewMutation(reviewKey.trim())
  const [active, setActive] = useState(() => {
    const last = savedPosition(reviewer, id)
    return (
      candidates.find((row) => row.id + ':' + row.review?.version === last) ??
      candidates.find(isPendingReview) ??
      candidates[0]
    )?.id
  })
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('')
  const [only, setOnly] = useState(false)
  const [selection, setSelection] = useState<string[]>([])
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [dialog, setDialog] = useState<{
    status: Decision
    keys: string[]
  } | null>(null)
  const [progress, setProgress] = useState('')
  const [summary, setSummary] = useState('')
  const [errors, setErrors] = useState<string[]>([])
  const requests = useRef(new Map<string, string>())
  const locked = useRef(false)
  const busy = !!progress
  const current = entries.find((item) => item.row.id === active) ?? entries[0]
  const editions = new Map(
    entries
      .filter((item) => source || item.set.id === id)
      .map((entry) => [entry.edition, entry]),
  )
  const edition = editions.has(current?.edition)
    ? current?.edition
    : entries[0]?.edition
  const group = entries.filter((item) => item.edition === edition)
  const tabs = [...new Set(group.map((item) => item.tab))]
  const tab = group.includes(current) ? current.tab : group[0]?.tab
  const selected = group.filter(
    (item) => item.canApprove && selection.includes(item.key),
  )
  const stale = selection.length - selected.length
  const list = group.filter(
    (item) =>
      item.tab === tab &&
      (!only || selected.includes(item)) &&
      reviewMatches(item.row, search, filter),
  )
  const position = Math.max(
    0,
    list.findIndex((item) => item.row.id === active),
  )
  const page = Math.floor(position / size) + 1
  const visible = list.slice((page - 1) * size, page * size)
  const hidden = selected.filter((item) => !visible.includes(item)).length
  const pending = group.filter((item) => isPendingReview(item.row)).length
  const actions = group.filter((item) => dialog?.keys.includes(item.key))
  const approve = dialog?.status === '확인'
  const invalid =
    !dialog ||
    actions.length !== dialog.keys.length ||
    actions.some((item) => item.readOnly || (approve && !item.canApprove))
  const dirty = !!selection.length || Object.values(notes).some(Boolean) || busy
  const top = useRef<HTMLDivElement>(null)
  const credentials = useRef<HTMLDetailsElement>(null)
  useEffect(() => {
    if (!dirty) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    const leave = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return
      const link = target.closest(
        'a:not([target="_blank"]), [data-review-back]',
      )
      if (!link) return
      const prevent =
        locked.current ||
        !window.confirm('선택과 작성 중인 사유를 버리고 이동할까요?')
      if (prevent) {
        event.preventDefault()
        event.stopPropagation()
      }
    }
    window.addEventListener('beforeunload', warn)
    document.addEventListener('click', leave, true)
    return () => {
      window.removeEventListener('beforeunload', warn)
      document.removeEventListener('click', leave, true)
    }
  }, [dirty])
  const focus = (entry: Entry) => {
    if (busy) return
    setActive(entry.row.id)
    rememberPosition(reviewer, entry.row)
  }
  const changeGroup = (entry: Entry) => {
    if (busy) return
    const switching = entry.edition !== edition
    if (
      switching &&
      dirty &&
      !window.confirm(
        '판본을 바꾸면 선택과 작성 중인 사유가 지워집니다. 이동할까요?',
      )
    )
      return
    if (switching) {
      setSelection([])
      setNotes({})
      setErrors([])
      setSummary('')
    }
    setOnly(false)
    setSearch('')
    setFilter('')
    focus(entry)
  }
  const updateKey = (value: string) => {
    setKey(value)
    setKeyVersion((v) => v + 1)
  }
  const submit = async () => {
    if (!dialog || invalid || locked.current || !reviewer || !reviewKey.trim())
      return
    locked.current = true
    const {status} = dialog
    setDialog(null)
    setErrors([])
    setSummary('')
    const report = (done: number) =>
      setProgress(`저장 중 · ${done}/${actions.length}건`)
    report(0)
    try {
      const result = await runReviews(
        actions,
        (entry) =>
          mutation.mutateAsync(
            makeRequest(
              entry,
              status,
              reviewer,
              approve ? '' : (notes[entry.key]?.trim() ?? ''),
              requests.current,
            ),
          ),
        report,
      )
      const {saved, conflicts, failures, remaining} = result
      setSelection((prev) =>
        prev.filter((key) => !saved.has(key) && !conflicts.has(key)),
      )
      setNotes((prev) =>
        Object.fromEntries(Object.entries(prev).filter(([k]) => !saved.has(k))),
      )
      setErrors(failures)
      setSummary(
        `${status === '초안' ? '확인 취소' : reviewLabels[status]} ${saved.size}건 저장 · 실패 ${failures.length}건 · 미시도 ${remaining}건`,
      )
      setProgress('최신 검수 상태 조회 중')
      await client.invalidateQueries()
      if (!failures.length) setOnly(false)
    } finally {
      locked.current = false
      setProgress('')
    }
  }
  const authFields = (
    <div className='flex flex-col gap-2'>
      <ReviewerInput id='review-person' disabled={busy} />
      <label htmlFor='review-key'>검수 키</label>
      <Input.Password
        id='review-key'
        autoComplete='off'
        value={reviewKey}
        disabled={busy}
        onChange={(e) => updateKey(e.target.value)}
      />
      <span className='secondary'>
        이름은 이 브라우저에 저장하고 키는 상세 페이지를 나가면 지웁니다.
      </span>
    </div>
  )
  return (
    <div className='rule-evidence flex flex-col min-w-0 gap-3'>
      <header className='flex flex-wrap items-center justify-between gap-3'>
        <div>
          <h2 className='section-title strong m-0'>
            {group[0]?.row.sourceTitle || source || jurisdiction}
          </h2>
          <div className='secondary'>
            {jurisdiction} · 시행 {group[0]?.row.effectiveFrom || '미상'} · 공포{' '}
            {group[0]?.row.promulgationNo || '미상'}
          </div>
        </div>
        {editions.size > 1 && (
          <Select
            aria-label='법령 및 판본'
            className='max-w-full'
            value={edition}
            disabled={busy}
            options={[...editions].map(([value, {row}]) => ({
              value,
              label:
                row.sourceTitle +
                ' · ' +
                row.effectiveFrom +
                ' · ' +
                row.promulgationNo,
            }))}
            onChange={(key) => changeGroup(editions.get(key)!)}
          />
        )}
        <div className='flex flex-wrap gap-3' aria-live='polite'>
          <strong>전체 {group.length}건</strong>
          <span>미검토 {pending}</span>
          {(['확인', '수정필요', '판단보류', '폐기'] as const).map((state) => (
            <span key={state}>
              {reviewLabels[state]}{' '}
              {group.filter((item) => item.row.review?.status === state).length}
            </span>
          ))}
        </div>
      </header>
      {loading && <span>관련 규칙 조회 중</span>}
      {incomplete && (
        <ArchiAlert
          type='warning'
          title='관련 규칙 일부를 조회하지 못했습니다.'
          action={
            <Button onClick={() => void client.invalidateQueries()}>
              다시 조회
            </Button>
          }
        />
      )}
      {note && (
        <details>
          <summary>개발 메모</summary>
          {note}
        </details>
      )}
      {ruleCount > rules.length && (
        <ArchiAlert
          type='warning'
          title={`표시하지 않은 규칙 ${ruleCount - rules.length}건`}
          description={
            excludedRules?.map((item) => item.id + ' · ' + item.reason) ??
            '제외 사유 미확인'
          }
        />
      )}
      <div className='flex flex-wrap items-center gap-2' ref={top}>
        {tabs.map((name) => (
          <Button
            key={name}
            disabled={busy}
            type={name === tab ? 'primary' : 'default'}
            aria-pressed={name === tab}
            onClick={() =>
              changeGroup(group.find((item) => item.tab === name)!)
            }
          >
            {name} {group.filter((item) => item.tab === name).length}
          </Button>
        ))}
        <div className='flex-1 min-w-36'>
          <Input
            allowClear
            aria-label='조문·지역·용도·규칙 번호'
            placeholder='조문·지역·용도·규칙 번호'
            disabled={busy}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          aria-label='개별 상태'
          disabled={busy}
          value={filter}
          onChange={setFilter}
          options={Object.entries({
            '': '전체 상태',
            미검토: '미검토',
            ...reviewLabels,
          }).map(([value, label]) => ({value, label}))}
        />
        <Button
          aria-pressed={only}
          disabled={busy}
          type={only ? 'primary' : 'default'}
          onClick={() => setOnly(!only)}
        >
          선택만 보기
        </Button>
      </div>
      <div className='secondary'>
        대조 항목 ·{' '}
        {
          compareFields[
            group.find((item) => item.tab === tab)?.set.type ?? type
          ]
        }
        <br />
        원문과 일치하는 행만 선택하세요. 수치 강조는 참고용입니다.
      </div>
      <div className={styles.comparisonList}>
        <div className={styles.comparisonHead}>
          <strong>조례·법령 원문</strong>
          <strong>등록된 규칙 · {list.length}건</strong>
        </div>
        {!list.length && (
          <div className='p-4'>
            표시할 규칙이 없습니다. 검색 조건과 선택한 탭을 확인하세요.
          </div>
        )}
        {visible.map((entry) => {
          const {key, row} = entry
          return (
            <ComparisonRow
              key={key}
              entry={entry}
              selected={selected.includes(entry)}
              active={row.id === active}
              busy={busy}
              reviewKey={reviewKey.trim()}
              keyVersion={keyVersion}
              draft={notes[key] ?? ''}
              onFocusRow={() => focus(entry)}
              onNote={(value) => {
                setNotes((prev) => ({...prev, [key]: value}))
                if (value.trim())
                  setSelection((prev) => prev.filter((k) => k !== key))
              }}
              onToggle={() =>
                setSelection((prev) =>
                  prev.includes(key)
                    ? prev.filter((k) => k !== key)
                    : [...prev, key],
                )
              }
              onDecision={(status) => setDialog({status, keys: [key]})}
            />
          )
        })}
      </div>
      {list.length > size && (
        <Pagination
          current={page}
          total={list.length}
          pageSize={size}
          showSizeChanger={false}
          disabled={busy}
          responsive
          onChange={(next) => {
            focus(list[(next - 1) * size])
            top.current?.scrollIntoView()
          }}
        />
      )}
      <footer className={`${styles.reviewSticky} ${styles.reviewBottom} ${styles.comparisonFooter} flex flex-col gap-2 py-3`}>
        {stale > 0 && (
          <span role='alert'>
            변경되거나 제외된 {stale}건은 승인할 수 없습니다. 원문을 다시
            대조하세요.
          </span>
        )}
        {summary && <div role='status'>{summary}</div>}
        {!!errors.length && (
          <div
            role='alert'
            className={`${styles.comparisonWarning} max-h-28 overflow-auto`}
          >
            {errors.map((error) => (
              <div key={error}>{error}</div>
            ))}
            최신 상태를 확인하고 남은 건만 다시 처리하세요.
          </div>
        )}
        <div className='flex flex-wrap gap-2 items-center'>
          <strong className='accent'>선택 {selected.length}건</strong>
          {hidden > 0 && <span>화면 밖 {hidden}건 포함</span>}
          <div className='flex-1' />
          <Button
            disabled={busy}
            onClick={() => {
              if (credentials.current)
                credentials.current.open = !credentials.current.open
            }}
          >
            검수자 설정
          </Button>
          <Button
            disabled={busy || !selection.length}
            onClick={() => setSelection([])}
          >
            선택 해제
          </Button>
          <Button
            type='primary'
            disabled={busy || !selected.length}
            onClick={() =>
              setDialog({
                status: '확인',
                keys: selected.map((entry) => entry.key),
              })
            }
          >
            {progress || `선택 ${selected.length}건 승인`}
          </Button>
        </div>
        <details ref={credentials}>
          <summary className='sr-only'>검수 키와 이름</summary>
          {!dialog && authFields}
        </details>
      </footer>
      <Modal
        title={
          approve
            ? `선택 ${actions.length}건 승인`
            : dialog?.status === '초안'
              ? '확인 취소'
              : ruleSetLabel(dialog?.status ?? '')
        }
        open={!!dialog}
        destroyOnHidden
        onCancel={() => setDialog(null)}
        okText={approve ? `${actions.length}건 확인으로 저장` : '저장'}
        cancelText='돌아가기'
        okButtonProps={{
          disabled: invalid || busy || !reviewer || !reviewKey.trim(),
        }}
        onOk={() => void submit()}
      >
        {invalid ? (
          <span role='alert'>
            규칙이나 근거가 바뀌었습니다. 다시 대조하세요.
          </span>
        ) : (
          <>
            <strong>
              {group[0]?.row.sourceTitle} · 시행 {group[0]?.row.effectiveFrom}
            </strong>
            <ul className='max-h-[32vh] overflow-auto pl-5'>
              {actions.map(({key, row, tab: name}) => (
                <li key={key}>
                  {name} · {row.sourceArticle} ·{' '}
                  {[...row.zones, ...row.uses, ...row.values].join(' · ')}
                  {!approve && ' — ' + notes[key]}
                </li>
              ))}
            </ul>
            {approve && (
              <p>
                선택한 규칙만 건별로 저장합니다. 원문 확인은 대지 적합 판정과
                별개입니다.
              </p>
            )}
            {authFields}
          </>
        )}
      </Modal>
    </div>
  )
}
export default RuleSetReview
