import styles from './SiteLawSearch.module.css'
import type {ChatAnswer, ChatPlan, ChatSource} from '@archi/types'
import {ArrowUpOutlined, ExportOutlined, ReadOutlined} from '@ant-design/icons'
import {Button, Input, Segmented} from 'antd'
import {useRef, useState, useLayoutEffect} from 'react'
import {useMobile} from '@/components/useMobile'
import {
  highlightedText,
  officialSource,
  useAskSiteLawMutation,
} from './siteChat'

interface Turn {
  question: string
  result: ChatAnswer
  date?: string
}
interface Selection {
  turn: Turn
  source: ChatSource
}

const SourcePanel = ({
  selected,
  select,
}: {
  selected?: Selection
  select: (value: Selection) => void
}) => {
  if (!selected)
    return (
      <p className='secondary m-0'>
        답변에서 인용 조문을 선택하면 이곳에 원문 발췌와 공식 출처가 표시됩니다.
      </p>
    )
  const {turn, source} = selected
  const {lawName, path, title, content, sourceUrl, number} = source
  const {sources} = turn.result
  const official = officialSource(sourceUrl)
  const pieces = highlightedText(turn.question, content, path)
  return (
    <>
      <div className='flex flex-wrap gap-2' role='group' aria-label='인용 조문'>
        {sources.map((item) => (
          <Button
            key={item.number}
            aria-pressed={number === item.number}
            onClick={() => select({turn, source: item})}
            className={styles.cite}
          >
            [{item.number}] {item.path}
          </Button>
        ))}
      </div>
      <dl className={`${styles.dates} my-4 flex flex-wrap justify-between gap-3 p-3`}>
        <div>
          <dt className='caption secondary'>검토 기준일</dt>
          <dd className='strong m-0'>{turn.date ?? '확인 필요'}</dd>
        </div>
        <div>
          <dt className='caption secondary'>인용 판본 시행일</dt>
          <dd className='strong m-0'>
            {official?.effectiveDate ?? '판본 확인 필요'}
          </dd>
        </div>
      </dl>
      <article className={`${styles.article} pt-5`}>
        <p className='secondary m-0'>{lawName}</p>
        <h3 className='section-title strong mt-2 mb-4'>
          {path} {title}
        </h3>
        <p className='caption muted mt-1'>
          강조 표시 · 질문과 일치하는 낱말 또는 조문 번호
        </p>
        <div className='whitespace-pre-wrap leading-8'>
          {pieces.map((piece, i) =>
            i % 2 ? <mark key={i}>{piece}</mark> : piece,
          )}
        </div>
        {official ? (
          <a
            className='strong mt-5 inline-flex min-h-11 items-center gap-2'
            href={official.url}
            target='_blank'
            rel='noopener noreferrer'
          >
            국가법령정보센터에서 보기 <ExportOutlined aria-hidden />
          </a>
        ) : (
          <p>공식 원문 주소를 확인할 수 없습니다.</p>
        )}
      </article>
    </>
  )
}

const SiteLawSearch = ({
  active,
  pnu,
  plan,
  referenceDate,
  onBack,
}: {
  active: boolean
  pnu: string | null
  plan: ChatPlan
  referenceDate?: string
  onBack: () => void
}) => {
  const mobile = useMobile()
  const [pane, setPane] = useState('질문·답변')
  const [draft, setDraft] = useState('')
  const [turns, setTurns] = useState<Turn[]>([])
  const [selected, setSelected] = useState<Selection>()
  const {mutate, isPending, isError, error, variables} = useAskSiteLawMutation()
  const [pointerFocus, setPointerFocus] = useState(false)
  const history = useRef<HTMLDivElement>(null)
  const article = useRef<HTMLDivElement>(null)
  const showSource = mobile && pane === '법령 원문'
  const enabled = import.meta.env.DEV && !!pnu && /^\d{19}$/.test(pnu)
  useLayoutEffect(() => {
    const list = history.current
    if (!list) return
    const last = list.lastElementChild
    const hasAnswer = !isPending && !isError
    if (last && hasAnswer) {
      list.scrollTop = list.scrollHeight - last.clientHeight - 64
    } else list.scrollTop = list.scrollHeight
  }, [turns, isPending, isError, active])
  useLayoutEffect(() => {
    if (article.current) article.current.scrollTop = 0
    if (showSource && active) article.current?.focus({preventScroll: true})
  }, [selected, showSource, active])
  const select = (value: Selection) => {
    setSelected(value)
    if (mobile) setPane('법령 원문')
  }
  const send = (question: string, retry = false) => {
    const blocked = !enabled || !question || isPending
    if (blocked || !pnu) return
    if (!retry) setDraft('')
    mutate(
      {question, pnu, plan},
      {
        onSuccess: (result) => {
          const turn = {question, result, date: referenceDate}
          setTurns((previous) => [...previous, turn])
          const [source] = result.sources
          setSelected(source ? {turn, source} : undefined)
        },
      },
    )
  }
  if (!active) return null
  const backButton = (
    <Button type='link' className='min-h-11 px-0' onClick={onBack}>
      ← 검토 결과로 돌아가기
    </Button>
  )
  return (
    <section
      className={`${styles.lawSearch} surface flex min-w-0 flex-col overflow-hidden`}
      aria-label='대지 법규 검색'
    >
      {mobile && (
        <div className='p-2'>
          <Segmented
            block
            aria-label='법규 검색 화면'
            options={['질문·답변', '법령 원문']}
            value={pane}
            onChange={setPane}
          />
        </div>
      )}
      <div className='grid min-h-0 flex-1 grid-cols-1 min-[841px]:grid-cols-2'>
        <div
          className={showSource ? 'hidden' : 'flex min-h-0 min-w-0 flex-col'}
        >
          <div className={`${styles.chatHead} flex min-h-[60px] flex-wrap items-center justify-between gap-1 px-3 py-2 min-[841px]:px-6`}>
            <h2
              id='search-title'
              tabIndex={-1}
              className='section-title strong m-0'
            >
              법규 검색
            </h2>
            {mobile && backButton}
          </div>
          <div
            role='log'
            aria-label='질문과 답변'
            tabIndex={0}
            ref={history}
            className='min-h-0 flex-1 overflow-y-auto p-3 min-[841px]:p-6'
          >
            {!turns.length && !isPending && !isError && (
              <p className='secondary'>
                이 대지의 관할 조례와 국가 법령에서 궁금한 내용을 질문하세요.
              </p>
            )}
            {turns.map((turn, index) => {
              const {
                question,
                result: {answer, sources, unverifiedReferences, siteFacts},
              } = turn
              return (
                <div key={index} className='mb-6'>
                  <p className={styles.question}>{question}</p>
                  <div className='strong mb-3 flex items-center gap-2'>
                    <img src='/favicon.png' alt='' width='22' height='22' />{' '}
                    ARCHI <span className='caption secondary'>AI 답변</span>
                  </div>
                  <div className='whitespace-pre-wrap leading-7'>
                    {answer.split(/(\[\d+\])/g).map((part, i) => {
                      const source = sources.find(
                        (item) => '[' + item.number + ']' === part,
                      )
                      return source ? (
                        <button
                          type='button'
                          className={styles.ref}
                          key={i}
                          aria-label={
                            part + ' ' + source.lawName + ' ' + source.path
                          }
                          onClick={() => select({turn, source})}
                        >
                          {part}
                        </button>
                      ) : (
                        part
                          .split(/(\*\*[^*]+\*\*)/g)
                          .map((piece, j) =>
                            j % 2 ? (
                              <strong key={j}>{piece.slice(2, -2)}</strong>
                            ) : (
                              piece
                            ),
                          )
                      )
                    })}
                  </div>
                  <p className='caption secondary mt-3 mb-0'>
                    반영한 대지·계획 · {siteFacts.join(' · ')}
                  </p>
                  {!sources.length && (
                    <p className='danger'>
                      인용된 근거가 없습니다. 공식 원문을 직접 확인하세요.
                    </p>
                  )}
                  {!!unverifiedReferences.length && (
                    <p className='danger'>
                      근거에서 확인되지 않은 조문 ·{' '}
                      {unverifiedReferences.join(', ')}
                    </p>
                  )}
                  <div className='mt-3 flex flex-wrap gap-2'>
                    {sources.map((source) => (
                      <Button
                        key={source.number}
                        icon={<ReadOutlined aria-hidden />}
                        className={styles.cite}
                        aria-pressed={selected?.source === source}
                        onClick={() => select({turn, source})}
                      >
                        [{source.number}] {source.lawName} {source.path}
                      </Button>
                    ))}
                  </div>
                </div>
              )
            })}
            {(isPending || isError) && (
              <p className={styles.question}>{variables?.question}</p>
            )}
            {isPending && <p>관련 조문을 찾고 있습니다…</p>}
            {isError && variables && (
              <div role='alert'>
                답변을 받지 못했습니다. {error.message}{' '}
                <Button onClick={() => send(variables.question, true)}>
                  다시 시도
                </Button>
              </div>
            )}
          </div>
          <form
            className='p-3 min-[841px]:p-6'
            onSubmit={(event) => {
              event.preventDefault()
              send(draft.trim())
            }}
          >
            <div
              className={`${styles.composer} flex items-end gap-1 p-1`}
              data-pointer-focus={pointerFocus}
            >
              <Input.TextArea
                aria-label='법규 질문'
                onPointerDown={() => setPointerFocus(true)}
                onBlur={() => setPointerFocus(false)}
                variant='borderless'
                autoSize={{minRows: 1, maxRows: 4}}
                placeholder='법규에 대해 질문하세요'
                maxLength={500}
                value={draft}
                disabled={!enabled}
                onChange={(event) => setDraft(event.target.value)}
                onPressEnter={(event) => {
                  const submit =
                    !event.shiftKey && !event.nativeEvent.isComposing
                  if (submit) {
                    event.preventDefault()
                    send(draft.trim())
                  }
                }}
              />
              <Button
                aria-label='질문 보내기'
                shape='circle'
                className='size-11 shrink-0'
                htmlType='submit'
                type='primary'
                disabled={!enabled || !draft.trim()}
                loading={isPending}
                icon={<ArrowUpOutlined />}
              />
            </div>
            <p className='caption secondary mt-2 mb-0'>
              {!import.meta.env.DEV
                ? '법규 질문은 개발 환경에서만 지원합니다.'
                : !enabled
                  ? '필지번호를 확인할 수 없어 질문을 보낼 수 없습니다.'
                  : '대지의 용도지역과 입력한 건축계획을 함께 보냅니다. 이전 대화는 반영되지 않습니다. AI 답변은 원문과 대조하세요.'}
            </p>
          </form>
        </div>
        <div
          className={
            mobile && !showSource
              ? 'hidden'
              : `${styles.source} flex min-h-0 min-w-0 flex-col`
          }
        >
          <div className={`${styles.chatHead} flex min-h-[60px] flex-wrap items-center justify-between gap-1 px-3 py-2 min-[841px]:px-6`}>
            <h2 className='section-title strong m-0'>법령 원문</h2>
            {backButton}
          </div>
          <div
            tabIndex={0}
            ref={article}
            role='region'
            aria-label='법령 원문'
            className='min-h-0 flex-1 overflow-y-auto p-3 min-[841px]:p-6'
          >
            {selected && (
              <p className='caption secondary'>
                발췌 ·{' '}
                {selected.turn.result.sources.indexOf(selected.source) + 1} /{' '}
                {selected.turn.result.sources.length}
              </p>
            )}
            <SourcePanel selected={selected} select={select} />
          </div>
        </div>
      </div>
    </section>
  )
}
export default SiteLawSearch
