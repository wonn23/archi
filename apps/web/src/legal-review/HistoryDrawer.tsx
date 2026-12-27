import {keys, labels, conditionDisplay} from './conditions'
import {useEffect, useRef, useState} from 'react'
import {Button, Drawer, Form, Input, InputNumber} from 'antd'
import {useMutation} from '@tanstack/react-query'
import type {HistorySnapshot} from '@archi/types'
import ArchiAlert from '@/components/ArchiAlert'
import {legalDrawerClassNames} from '@/components/legalDrawer'
import LegalSearchPanel from '@/legal-search/components/LegalSearchPanel'
import type {LegalSearchState} from '@/legal-search/legalSearchParams'
import Fields from './ReviewFields'
import {toReviewRequest, type ReviewDraft} from './reviewRequest'
import ReviewResults from './ReviewResults'
import {historyRequest, historyError, validId, type Task} from './history'

const heading = 'strong cursor-pointer py-3'
type Draft = ReviewDraft & {projectKey?: string}
const HistoryDrawer = ({initial}: {initial: ReviewDraft}) => {
  const [open, setOpen] = useState(false)
  const [record, setRecord] = useState<HistorySnapshot>()
  const [source, setSource] = useState<HistorySnapshot>()
  const [id, setId] = useState('')
  const [editing, setEditing] = useState(false)
  const [past, setPast] = useState(false)
  const [budget, setBudget] = useState<number | null>(null)
  const [search, setSearch] = useState<LegalSearchState>()
  const [notice, setNotice] = useState('')
  const target = useRef<HTMLDivElement>(null)
  const active = useRef<AbortController | null>(null)
  const {mutate, isPending, error, reset, variables} = useMutation({
    mutationFn: ({task, signal}: {task: Task; signal: AbortSignal}) =>
      historyRequest(task, signal),
    retry: false,
    gcTime: 0,
    networkMode: 'always',
  })
  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => {
    if (error || record || notice) {
      target.current?.focus({preventScroll: true})
      target.current?.scrollIntoView({block: 'start', behavior: 'instant'})
    }
  }, [error, record, notice])
  const clear = () => {
    active.current?.abort()
    active.current = null
    reset()
    setRecord(undefined)
    setNotice('')
    setEditing(false)
    setSource(undefined)
    setBudget(null)
  }
  const perform = (task: Task) => {
    if (active.current) return
    const controller = new AbortController()
    active.current = controller
    setNotice('')
    if (task.kind !== 'export') setRecord(undefined)
    if (task.kind === 'load') {
      setId(task.id)
      setEditing(false)
      setSource(undefined)
    }
    mutate(
      {task, signal: controller.signal},
      {
        onSuccess: (data) => {
          if (controller.signal.aborted) return
          if (task.kind === 'export') {
            setNotice('근거 Excel 파일을 생성했습니다.')
            return
          }
          setRecord(data)
          setEditing(false)
          setPast(task.kind === 'load')
          setId(data.runId)
          setBudget(
            task.kind === 'start' ? (task.body.input.nodeBudget ?? null) : null,
          )
          setSource(undefined)
        },
        onError: () => {
          if (task.kind === 'export') setRecord(undefined)
        },
        onSettled: () => {
          if (active.current === controller) active.current = null
        },
      },
    )
  }
  const load = (key: string) =>
    perform({kind: 'load', id: key.trim().toLowerCase()})
  const edit = (prior?: HistorySnapshot) => {
    clear()
    setSource(prior)
    setEditing(true)
  }
  const start = (draft: Draft) => {
    const {projectKey} = draft
    perform({
      kind: 'start',
      body: {
        projectKey: source ? source.projectKey : projectKey?.trim() || null,
        input: toReviewRequest(draft, source?.runId),
      },
    })
  }
  const draft = source
    ? {
        ...source.input,
        projectKey: source.projectKey,
        changeReason: '',
        zones: source.input.zones?.join(', '),
        uses: source.input.uses?.join(', '),
      }
    : initial
  const direct = () =>
    setSearch({
      keyword: '',
      tab: 'laws',
      searchScope: 'BODY',
      page: 1,
      includesUpcoming: false,
      database: {
        jurisdiction: record?.input.jurisdiction ?? '',
        asOf: record?.asOf ?? '',
      },
    })
  const unsupported =
    record &&
    (record.input.parcel ||
      record.input.address ||
      record.input.zoneAreasM2?.length)
  const locked = isPending
  return (
    <>
      <Button aria-haspopup='dialog' onClick={() => setOpen(true)}>
        검토 기록
      </Button>
      <Drawer
        title='검토 기록'
        open={open}
        size='min(720px, 100vw)'
        destroyOnHidden
        classNames={legalDrawerClassNames}
        onClose={() => {
          clear()
          setSearch(undefined)
          setOpen(false)
        }}
      >
        <div className='grid min-w-0 gap-4 [overflow-wrap:anywhere]'>
          <div className='secondary'>
            개발 DB · 가상 사례만 저장하세요. 실제 주소와 개인정보는 입력하지
            마세요. 다시 열려면 실행 ID가 필요합니다.
          </div>
          {!editing && (
            <div className='flex flex-wrap gap-2'>
              <Input
                aria-label='실행 ID'
                className='min-w-0 flex-auto'
                placeholder='실행 ID'
                value={id}
                disabled={locked}
                onChange={(e) => {
                  clear()
                  setId(e.target.value)
                }}
                onPressEnter={() => {
                  if (validId(id.trim())) load(id)
                }}
              />
              <Button
                disabled={locked || !validId(id.trim())}
                onClick={() => load(id)}
              >
                기록 열기
              </Button>
              <Button type='primary' disabled={locked} onClick={() => edit()}>
                새 검토
              </Button>
              <Button disabled={locked} onClick={direct}>
                법규 직접 검색
              </Button>
            </div>
          )}
          <div
            ref={target}
            tabIndex={-1}
            className='grid min-w-0 scroll-mt-3 gap-3'
          >
            {isPending && (
              <div role='status'>
                {variables?.task.kind === 'resume' ? '저장 확인 중' : '처리 중'}{' '}
                · 비교 보류
              </div>
            )}
            {notice && <div role='status'>{notice}</div>}
            {error && (
              <ArchiAlert
                type='error'
                title='검토 기록 확인 필요'
                description={[
                  historyError(error),
                  variables?.task.kind === 'start'
                    ? '실행 ID를 받지 못했습니다. 중복 저장에 유의하세요.'
                    : '실행 ID를 확인하고 기록 열기로 원본을 다시 조회하세요.',
                ]}
              />
            )}
            {editing && (
              <>
                <h3 className='section-title m-0'>
                  {source ? '현재 기준 재검토' : '새 검토'}
                </h3>
                {source && (
                  <div>
                    이전 실행 {source.runId} · 기준일과 입력을 확인하세요. 새
                    실행 ID로 저장합니다. 기준일은 원본 값이므로 원하는 날짜로
                    변경하세요.
                  </div>
                )}
                <Form
                  layout='vertical'
                  name='history'
                  initialValues={draft}
                  disabled={locked}
                  onFinish={start}
                  onValuesChange={() => {
                    if (error) reset()
                  }}
                >
                  <div className='grid gap-4'>
                    <Form.Item
                      name='projectKey'
                      label='프로젝트 키'
                      rules={[
                        {
                          pattern: /^[가-힣a-zA-Z0-9_-]{1,80}$/,
                          message:
                            '한글·영문·숫자·밑줄·붙임표로 80자까지 입력하세요.',
                        },
                      ]}
                    >
                      <Input
                        disabled={locked || !!source}
                        placeholder='비우면 임시 보관'
                      />
                    </Form.Item>
                    <Fields previous={!!source} />
                    <div className='flex flex-wrap gap-2'>
                      <Button htmlType='submit' type='primary' loading={locked}>
                        실행 ID 발급
                      </Button>
                      <Button
                        onClick={() => {
                          const old = source
                          clear()
                          if (old) load(old.runId)
                        }}
                      >
                        취소
                      </Button>
                    </div>
                  </div>
                </Form>
              </>
            )}
            {record && (
              <>
                <div className='surface grid min-w-0 gap-2 p-3'>
                  <div className='strong' role='status'>
                    {past ? '과거 기록' : '현재 검토'} · {record.state} · 비교
                    보류
                  </div>
                  <div>
                    실행 ID <strong>{record.runId}</strong>
                  </div>
                  <div>
                    법적 기준일 {record.asOf ?? '미확인'} · 신청일{' '}
                    {record.input.eventDate ?? '미확인'}
                  </div>
                  <div>자료 확인 {record.knownAt}</div>
                  <div>생성 {record.createdAt}</div>
                  <div>
                    {record.projectKey
                      ? '프로젝트 ' + record.projectKey
                      : '임시 보관 · 만료 ' + (record.expiresAt ?? '미확인')}
                  </div>
                  <div>
                    세대 {record.generationId} · {record.catalog} · 실행기{' '}
                    {record.engine} · 진행 단계 {record.step}
                  </div>
                  {record.input.previousRunId && (
                    <Button
                      className='h-auto whitespace-normal'
                      disabled={locked}
                      onClick={() => load(record.input.previousRunId!)}
                    >
                      이전 실행 열기 · {record.input.previousRunId}
                    </Button>
                  )}
                  {record.input.changeReason && (
                    <div>변경 사유 · {record.input.changeReason}</div>
                  )}
                  <details>
                    <summary className={heading}>저장 입력과 버전</summary>
                    <div>
                      관할 {record.input.jurisdiction ?? '미확인'} ·{' '}
                      {record.input.zones?.join(', ') || '지역 미확인'} ·{' '}
                      {record.input.uses?.join(', ') || '용도 미확인'}
                    </div>
                    {keys
                      .filter((k) => record.input[k] != null)
                      .map((k) => (
                        <div key={k}>
                          {labels[k]} · {conditionDisplay(record.input[k])}
                        </div>
                      ))}
                    <pre className='whitespace-pre-wrap break-all'>
                      {JSON.stringify(
                        {
                          입력: record.input,
                          항목버전: record.versions,
                          입력지문: record.inputDigest,
                          항목지문: record.catalogHash,
                          보류지문: record.holdDigest,
                        },
                        null,
                        2,
                      )}
                    </pre>
                  </details>
                </div>
                <ArchiAlert
                  type='warning'
                  title={
                    '저장 기준 보류 ' + record.holdCount + '건 · 승인 미확인'
                  }
                  description='저장 상태는 법규 판정과 별개입니다. 미확인 자료와 개정 영향은 직접 확인하세요.'
                />
                <div className='flex flex-wrap items-center gap-2'>
                  {record.resumable && (
                    <>
                      <InputNumber
                        aria-label='이번 탐색 한도'
                        min={1}
                        max={2000}
                        precision={0}
                        controls={false}
                        className='w-36'
                        placeholder='이번 탐색 한도'
                        value={budget}
                        onChange={setBudget}
                        disabled={locked}
                      />
                      <Button
                        type='primary'
                        disabled={locked}
                        onClick={() =>
                          perform({
                            kind: 'resume',
                            record,
                            budget: budget ?? undefined,
                          })
                        }
                      >
                        {record.state === '시작' ? '탐색 시작' : '이어서 검토'}
                      </Button>
                    </>
                  )}
                  {record.state === '저장완료' && (
                    <Button
                      disabled={locked}
                      onClick={() => perform({kind: 'export', record})}
                    >
                      근거 Excel
                    </Button>
                  )}
                  {unsupported ? (
                    <span>
                      주소·필지 또는 용도지역별 면적을 포함한 기록은 이 양식에서
                      재검토할 수 없습니다. 원본을 보존하고 별도로 새 검토를
                      시작하세요.
                    </span>
                  ) : (
                    <Button disabled={locked} onClick={() => edit(record)}>
                      현재 기준 재검토
                    </Button>
                  )}
                </div>
                {!record.resumable && record.state !== '저장완료' && (
                  <div>
                    이 기록은 열람만 가능합니다. 기준 또는 실행기 변경 여부를
                    확인하세요.
                  </div>
                )}
                {record.result && !record.result.supplement && (
                  <p>
                    이 기록에는 조건별 질문과 당시 갱신 상태가 저장되지
                    않았습니다. 최신성 및 적용 여부는 미확인입니다.
                  </p>
                )}
                {record.result && <ReviewResults data={record.result} />}
              </>
            )}
          </div>
        </div>
        <Drawer
          open={!!search}
          title='법규 직접 검색'
          onClose={() => setSearch(undefined)}
          size='min(540px,100vw)'
          classNames={legalDrawerClassNames}
        >
          {search && (
            <>
              <p className='secondary'>
                입력한 검색어로만 조회합니다. 타 관할 결과는 현재 대지의 적용
                근거로 추천하지 않습니다.
              </p>
              <LegalSearchPanel state={search} onChange={setSearch} />
            </>
          )}
        </Drawer>
      </Drawer>
    </>
  )
}
export default HistoryDrawer
