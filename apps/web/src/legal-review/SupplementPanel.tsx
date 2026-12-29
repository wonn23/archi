import type {
  LegalReviewResponse,
  ReviewFreshness,
  ReviewEvidence,
} from '@archi/types'
import {Button} from 'antd'
import {useQuery} from '@tanstack/react-query'
import axios from 'axios'
import {formatArticle} from '@/regulation-limits/lawLink'
import {grounds, scheduleText, validFreshness} from './supplement'

const summary = 'strong cursor-pointer py-3'
const Freshness = ({data}: {data: ReviewFreshness}) => {
  const {enabled, generationId, publishedAt, scopes} = data
  return (
    <div className='grid min-w-0 gap-3 pb-3'>
      <div>
        자동 갱신 설정 {enabled ? '활성' : '비활성'} · {scheduleText(data)}
        <br />
        세대 {generationId ?? '미확인'} · 게시 {publishedAt ?? '미확인'}
      </div>
      {!scopes.length && <span>영향 범위 미확인</span>}
      {scopes.map((s, i) => (
        <div className='separated grid gap-1 pt-2' key={i}>
          <strong>
            {s.scope} · {s.topic ?? '항목 미확인'} · {s.state}
          </strong>
          <div>마지막 시도 {s.lastAttemptAt ?? '미확인'}</div>
          <div>전량 성공 {s.lastSuccessAt ?? '미확인'}</div>
          <div>
            마지막 실패 {s.lastFailureAt ?? '미확인'} ·{' '}
            {s.failure ?? '사유 미확인'}
          </div>
          <div>
            재시도 예정 {s.retryAt ?? '미확인'} · 횟수 {s.retries ?? '미확인'}
          </div>
          {s.holds.map((h, j) => (
            <div key={j}>
              보류 · {h.key} · 버전 {h.epoch} · {h.reason}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
const Current = ({
  jurisdiction,
  runId,
}: {
  jurisdiction: string | null
  runId: string
}) => {
  const query = useQuery({
    queryKey: ['review-freshness', runId, jurisdiction],
    queryFn: async ({signal}) => {
      const {data} = await axios.post<ReviewFreshness>(
        '/api/legal/freshness',
        {jurisdiction},
        {signal, timeout: 15000},
      )
      if (!validFreshness(data)) throw new Error('갱신 상태 미확인')
      return data
    },
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    networkMode: 'always',
  })
  const {data, isError, isFetching, refetch} = query
  return (
    <section className='surface grid min-w-0 gap-2 p-3'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <strong>현재 갱신 상태</strong>
        <Button loading={isFetching} onClick={() => void refetch()}>
          다시 조회
        </Button>
      </div>
      <div className='secondary'>
        현재 조회는 실행 당시 기록과 파일을 변경하지 않습니다.
      </div>
      {isFetching ? (
        <span role='status'>조회 중 · 비교 보류</span>
      ) : isError || !data ? (
        <span role='alert'>
          현재 상태 미확인 · 조회 실패로 비교를 보류합니다.
        </span>
      ) : (
        <Freshness data={data} />
      )}
    </section>
  )
}
const Location = ({ground: g}: {ground: ReviewEvidence}) => (
  <div className='secondary'>
    {g.ref} · {g.title ?? '자료 미확인'} {formatArticle(g.path)} · {g.role} ·{' '}
    {g.state} · 판본 {g.serial ?? '미확인'} · {g.jurisdiction ?? '관할 미확인'}{' '}
    · 시행 {g.effective ?? '미확인'}
    <br />
    원문 지문 {g.contentHash ?? '미확인'}
  </div>
)
const SupplementPanel = ({data}: {data: LegalReviewResponse}) => {
  const {supplement: s, runId, jurisdiction} = data
  if (!s) return null
  const evidence = grounds(data)
  const topics = [...new Set(s.checks.map((c) => c.topic))]
  return (
    <>
      {s.modelNotice && (
        <div role='status' className='surface p-3'>
          추천 축소 · {s.modelNotice}
        </div>
      )}
      <div className='grid min-w-0 gap-2'>
        <strong>조건별 확인 사항 · 판정 보류</strong>
        {topics.map((topic) => (
          <details className='surface min-w-0 px-3' key={topic}>
            <summary className={summary}>{topic} 질문 · 보류</summary>
            {s.checks
              .filter((c) => c.topic === topic)
              .map((c, i) => (
                <div className='separated grid min-w-0 gap-2 py-3' key={i}>
                  <strong>
                    {c.condition} · {c.status}
                  </strong>
                  <div>{c.reason}</div>
                  <div className='accent strong'>{c.question}</div>
                  {c.refs.length ? (
                    c.refs.map((ref, j) => (
                      <Location
                        key={j}
                        ground={evidence.find((e) => e.ref === ref)!}
                      />
                    ))
                  ) : (
                    <span>근거 위치 미확인</span>
                  )}
                </div>
              ))}
          </details>
        ))}
        {s.links.length > 0 && (
          <details className='surface min-w-0 px-3'>
            <summary className={summary}>
              신구 근거 대조 · {s.links.length}쌍
            </summary>
            {s.links.map((l, i) => (
              <div className='separated grid gap-2 py-3' key={i}>
                <strong>{l.relation} · 승계 미확인</strong>
                {l.reason}
                <strong>종전</strong>
                <Location ground={l.previous} />
                <strong>변경</strong>
                <Location ground={l.current} />
              </div>
            ))}
          </details>
        )}
        {!!s.pendingLinks?.length && (
          <section className='surface min-w-0 p-3'>
            <strong>미완료 판본 관계 · {s.pendingLinks.length}건</strong>
            <p className='secondary'>
              후보 식별자만 표시합니다. 양쪽 원문을 확인할 때까지 승계를
              보류합니다.
            </p>
            {s.pendingLinks.map((l, i) => (
              <div className='separated grid gap-2 py-3' key={i}>
                <strong>
                  {l.kind} · {l.src} → {l.target}
                </strong>
                <div>{l.note}</div>
                {data.pendingPaths
                  .filter((p) => p.key.endsWith('/' + l.id))
                  .map((p) => (
                    <div key={p.key} className='accent strong'>
                      {p.nextQuestion}
                    </div>
                  ))}
              </div>
            ))}
          </section>
        )}
      </div>
      <details className='surface min-w-0 px-3'>
        <summary className={summary}>
          실행 당시 갱신 상태 · 세대 {s.freshness.generationId ?? '미확인'}
        </summary>
        <Freshness data={s.freshness} />
      </details>
      <Current runId={runId} jurisdiction={jurisdiction} />
    </>
  )
}
export default SupplementPanel
