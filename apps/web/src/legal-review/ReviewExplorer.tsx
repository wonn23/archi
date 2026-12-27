import {legalDbEnabled} from '@/lib/legalDb'
import {FileSearchOutlined} from '@ant-design/icons'
import type {LegalReviewResponse} from '@archi/types'
import {Button, Drawer, Form} from 'antd'
import {useEffect, useRef, useState} from 'react'
import ArchiAlert from '@/components/ArchiAlert'
import {legalDrawerClassNames} from '@/components/legalDrawer'
import LegalSearchPanel from '@/legal-search/components/LegalSearchPanel'
import type {LegalSearchState} from '@/legal-search/legalSearchParams'
import {ReviewError, useLegalReviewMutation} from './review.queries'
import Fields from './ReviewFields'
import HistoryDrawer from './HistoryDrawer'
import TransitionDrawer from './TransitionDrawer'
import {toReviewRequest, type ReviewDraft} from './reviewRequest'
import ReviewResults from './ReviewResults'
import RuleStatusPanel from './RuleStatusPanel'
import {ruleStatusEnabled} from './ruleStatus'

const ExplorerBody = ({initial}: {initial: ReviewDraft}) => {
  const [form] = Form.useForm<ReviewDraft>()
  const [editing, setEditing] = useState(true)
  const [prior, setPrior] = useState<LegalReviewResponse>()
  const [search, setSearch] = useState<LegalSearchState>()
  const controller = useRef<AbortController | null>(null)
  const result = useRef<HTMLDivElement>(null)
  const {
    mutate,
    isPending,
    data: response,
    error,
    reset,
  } = useLegalReviewMutation()
  const data = response?.review
  const status = response?.status
  const failure = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!error) return
    failure.current?.focus({preventScroll: true})
    failure.current?.scrollIntoView({block: 'center', behavior: 'instant'})
  }, [error])
  const discard = () => {
    controller.current?.abort()
    controller.current = null
    reset()
  }
  const openSearch = () => {
    const {jurisdiction, asOf} = form.getFieldsValue()
    setSearch({
      keyword: '',
      tab: 'laws',
      searchScope: 'BODY',
      page: 1,
      includesUpcoming: false,
      database: {jurisdiction: jurisdiction?.trim() ?? '', asOf: asOf ?? ''},
    })
  }
  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (!editing && response) {
      result.current?.focus({preventScroll: true})
      result.current?.scrollIntoView({block: 'start', behavior: 'instant'})
    } else if (editing && prior) form.focusField('jurisdiction')
  }, [editing, response, form, prior])
  const run = (draft: ReviewDraft) => {
    if (isPending) return
    const request = new AbortController()
    controller.current = request
    mutate(
      {
        input: toReviewRequest(draft, prior?.runId),
        signal: request.signal,
      },
      {
        onSuccess: () => {
          if (controller.current === request && !request.signal.aborted)
            setEditing(false)
        },
      },
    )
  }
  const edit = () => {
    setPrior(data)
    discard()
    setEditing(true)
    form.setFieldValue('changeReason', '')
  }
  return (
    <div className='grid min-w-0 gap-4 [overflow-wrap:anywhere]'>
      <div className='secondary'>
        신축 14분야의 근거와 확인할 조건을 찾습니다. 패널을 닫으면 입력과 결과가
        사라집니다.
      </div>
      {editing && ruleStatusEnabled && (
        <div className='grid gap-2'>
          <div role='status' className='strong'>
            {isPending
              ? '검수 상태 확인 중 · 비교 보류'
              : '건축사 검수 전 · 건폐율·용적률 비교 보류'}
          </div>
          <Button onClick={openSearch}>법규 직접 검색</Button>
        </div>
      )}
      <div hidden={!editing}>
        <Form
          form={form}
          initialValues={initial}
          layout='vertical'
          onFinish={run}
          disabled={isPending && !ruleStatusEnabled}
          onValuesChange={() => {
            if (error || isPending) discard()
          }}
        >
          <div className='grid gap-4'>
            <div className='strong'>
              모르는 항목은 비워 두세요. 주소와 필지 번호는 전송하지 않습니다.
            </div>
            <Fields previous={!!prior} />
            {error && (
              <div ref={failure} tabIndex={-1}>
                <ArchiAlert
                  type='error'
                  title='신축 근거 탐색 실패'
                  description={error.message}
                />
              </div>
            )}
            <Button
              type='primary'
              size='large'
              htmlType='submit'
              loading={isPending}
            >
              {isPending
                ? '탐색 중'
                : error instanceof ReviewError && error.retryable
                  ? '다시 탐색'
                  : '근거 탐색'}
            </Button>
          </div>
        </Form>
      </div>
      {!editing && response && (
        <div
          ref={result}
          tabIndex={-1}
          className='grid min-w-0 scroll-mt-3 gap-4'
        >
          <div className='flex flex-wrap gap-2'>
            <Button onClick={edit}>조건 수정</Button>
            <Button onClick={openSearch}>법규 직접 검색</Button>
            {ruleStatusEnabled && (
              <Button
                onClick={() => {
                  setEditing(true)
                  run(form.getFieldsValue())
                }}
              >
                다시 조회
              </Button>
            )}
          </div>
          {status && (
            <RuleStatusPanel
              status={status}
              eventDate={form.getFieldValue('eventDate')}
            />
          )}
          {data && <ReviewResults data={data} />}
        </div>
      )}
      {prior && !ruleStatusEnabled && (
        <details className='surface p-3'>
          <summary className='strong cursor-pointer'>
            이전 요청 · {prior.asOf ?? '기준일 미정'}
          </summary>
          <ReviewResults data={prior} />
        </details>
      )}
      <Drawer
        title='법규 직접 검색'
        open={!!search}
        size='min(540px, 100vw)'
        classNames={legalDrawerClassNames}
        onClose={() => setSearch(undefined)}
      >
        {search && <LegalSearchPanel state={search} onChange={setSearch} />}
      </Drawer>
    </div>
  )
}

const ReviewExplorer = ({initial = {}}: {initial?: ReviewDraft}) => {
  const [open, setOpen] = useState(false)
  if (!legalDbEnabled) return null
  return (
    <>
      <Button
        aria-haspopup='dialog'
        icon={<FileSearchOutlined aria-hidden='true' />}
        onClick={() => setOpen(true)}
      >
        신축 근거 탐색
      </Button>
      <HistoryDrawer initial={initial} />
      {import.meta.env.DEV && (
        <TransitionDrawer initial={initial.jurisdiction} />
      )}
      <Drawer
        title='신축 근거 탐색'
        open={open}
        onClose={() => setOpen(false)}
        destroyOnHidden
        size='min(680px, 100vw)'
        classNames={legalDrawerClassNames}
        extra={<Button onClick={() => setOpen(false)}>돌아가기</Button>}
      >
        {open && <ExplorerBody initial={initial} />}
      </Drawer>
    </>
  )
}
export default ReviewExplorer
