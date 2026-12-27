import SupplementPanel from './SupplementPanel'
import type {
  LegalReviewResponse,
  ReviewBranch,
  ReviewEvidence,
} from '@archi/types'
import {ExclamationCircleOutlined} from '@ant-design/icons'
import ArchiAlert from '@/components/ArchiAlert'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import {formatArticle, lawArticleUrl} from '@/regulation-limits/lawLink'
import {registeredCount} from './reviewRequest'

const routeNames: Record<string, string> = {
  BCR: '건폐율',
  FAR: '용적률',
  exceptions: '예외와 완화',
  MIX: '복수 용도지역',
  계획영향: '지구단위계획 영향',
  이전: '종전판',
  이후: '개정판',
  A: '용도 허용',
  B: '용도 허용',
}
const zoneName = (name: string) =>
  name
    .split(' + ')
    .map((z) =>
      z === 'A' ? '제1종일반주거지역' : z === 'B' ? '제2종일반주거지역' : z,
    )
    .join(' · ')
const summary = 'strong cursor-pointer py-3 focus-visible:underline'
const Evidence = ({item}: {item: ReviewEvidence}) => {
  const {
    ref,
    role,
    state,
    title,
    path,
    fragmentId,
    excerpt,
    serial,
    jurisdiction,
    effective,
    reason,
    needed,
    nextQuestion,
    url,
  } = item
  const found = state === '위치확인' && fragmentId != null
  const official =
    found && url && /^https:\/\/([a-z0-9-]+\.)*law\.go\.kr\//i.test(url)
      ? url
      : null
  const reference = {
    title: title ?? '필요 자료',
    article: path,
    isOrdinance: !!official?.includes('/ordinInfoP.do'),
    sourceUrl: official,
  }
  return (
    <li className='separated flex flex-col gap-1 py-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <span className='accent strong'>{role}</span>
        <span className='secondary'>
          {found ? '위치 확인' : state === '미완료' ? '미완료' : '미확인'} ·{' '}
          {ref}
        </span>
      </div>
      <div className='strong'>
        {official && title && path ? (
          <LawArticleLink {...reference} />
        ) : (
          <>
            {title ?? '필요 자료'} {formatArticle(path ?? '')}
          </>
        )}
      </div>
      {found && excerpt && <div className='whitespace-pre-wrap'>{excerpt}</div>}
      {found && (
        <div className='caption secondary'>
          {jurisdiction === 'KR' ? '전국' : (jurisdiction ?? '관할 미확인')} ·
          판본 {serial ?? '미확인'} · 시행 {effective ?? '미확인'}
        </div>
      )}
      <div className='secondary'>{reason}</div>
      {needed && <div>확인 자료 · {needed}</div>}
      {!found && nextQuestion && <div>다음 질문 · {nextQuestion}</div>}
      {official && (
        <a
          className='self-start'
          href={
            reference.isOrdinance
              ? (lawArticleUrl(reference) ?? official)
              : official
          }
          target='_blank'
          rel='noreferrer'
        >
          공식 원문 ↗
          <span className='sr-only'>
            {' '}
            {title} {formatArticle(path ?? '')} 새 탭에서 열기
          </span>
        </a>
      )}
    </li>
  )
}

const Branch = ({branch}: {branch: ReviewBranch}) => {
  const {key, zone, use, status, evidence, relations, requests, row} = branch
  return (
    <details className='separated'>
      <summary className={summary}>
        {[
          routeNames[key],
          zone ? zoneName(zone) : '지역 미정',
          use ?? '용도 미정',
          status,
        ]
          .filter(Boolean)
          .join(' · ')}
      </summary>
      {row && <div className='secondary'>참조 행 · {row}</div>}
      <ul className='m-0 list-none p-0'>
        {evidence.map((item, i) => (
          <Evidence key={i} item={item} />
        ))}
      </ul>
      {(relations.length > 0 || requests.length > 0) && (
        <details className='pb-3'>
          <summary className={summary}>연결 경로와 추가 요청</summary>
          {relations.map(({src, target, kind, note, state}, i) => (
            <p key={i}>
              {kind} · {src} → {target} · {state} · {note}
            </p>
          ))}
          {requests.map(({src, target, reason}, i) => (
            <p key={i}>
              {src} → {target} · {reason}
            </p>
          ))}
        </details>
      )}
    </details>
  )
}

const ReviewResults = ({data}: {data: LegalReviewResponse}) => {
  const {
    items,
    registrationComplete,
    progress,
    directOnly,
    questions,
    unknownBranches,
    unknownInputs,
    impacted,
    routes,
    pendingPaths,
    runId,
    previousRunId,
    changeReason,
    asOf,
    jurisdiction,
    catalog,
    generationId,
    knownAt,
    sourceKnownAt,
  } = data
  const count = registeredCount(data)
  const registered = registrationComplete && count === 14 && items.length === 14
  const {confirmed, unresolved, remaining, visited} = progress
  return (
    <div className='flex min-w-0 flex-col gap-4 [overflow-wrap:anywhere]'>
      <div role='status'>
        <div className='secondary'>
          기준일 {asOf ?? '미정'} · 관할 {jurisdiction ?? '미정'}
        </div>
        <div className='mt-2 flex flex-wrap items-center gap-2'>
          <strong className='section-title'>
            분야 {count}/14 {registered ? '등록' : '등록 미완료'}
          </strong>
          <span
            className='review-chip inline-flex items-center gap-1.5 px-2 py-0.5'
            data-tone='warning'
          >
            <ExclamationCircleOutlined aria-hidden='true' />
            검토 미완료
          </span>
        </div>
        <div className='secondary mt-2'>
          경로 탐색 {visited} · 위치 확인 {confirmed} · 미해결 {unresolved} ·
          남은 경로 {remaining}
        </div>
      </div>
      {directOnly && (
        <ArchiAlert
          type='warning'
          title='직접 검색만 지원합니다'
          description='현재 지원하는 관할·지역·기준일 범위를 벗어났습니다. 표시된 자료는 직접 확인하세요.'
        />
      )}
      {remaining > 0 && (
        <ArchiAlert
          type='warning'
          title='탐색 한도에 도달했습니다'
          description='미완료 경로와 다음 질문을 확인하세요. 다시 탐색하면 처음부터 새로 조회합니다.'
        />
      )}
      <div className='secondary'>
        모든 분야는 적용 미확인·비교 보류 상태입니다. 조문 위치만으로 적용
        여부를 판단할 수 없습니다.
      </div>
      <SupplementPanel data={data} />
      {unknownBranches.length > 0 && (
        <div>미정 분기 · {unknownBranches.join(' · ')}</div>
      )}
      {unknownInputs.length > 0 && (
        <div>미확인 입력 · {unknownInputs.join(' · ')}</div>
      )}
      {impacted.length > 0 && (
        <div className='strong'>추가 확인 대상 · {impacted.join(' · ')}</div>
      )}
      <details className='surface px-3'>
        <summary className={summary}>다음 질문 {questions.length}건</summary>
        <ul className='mt-0 grid gap-2 pl-5'>
          {questions.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ul>
      </details>
      <section aria-label='신축 검토 분야' className='surface px-3'>
        {items.map(
          (
            {
              code,
              label,
              reason,
              question,
              inputs,
              nextCheck,
              branches,
              support,
            },
            i,
          ) => (
            <details className='separated' key={i}>
              <summary className={summary}>
                <span className='accent'>{code}</span> {label}{' '}
                <span className='secondary'>· {support} · 미확인</span>
              </summary>
              <div className='flex flex-col gap-2 pb-3'>
                <div>선정 이유 · {reason}</div>
                <div className='secondary'>
                  필요 입력 · {inputs.join(' · ')}
                </div>
                <div className='strong'>{question}</div>
                <div>다음 확인 · {nextCheck}</div>
                {branches.map((branch, j) => (
                  <Branch key={j} branch={branch} />
                ))}
              </div>
            </details>
          ),
        )}
      </section>
      {routes.length > 0 && (
        <section className='surface px-3'>
          <h3 className='strong my-3'>별도 근거 경로</h3>
          {routes.map((branch, i) => (
            <Branch branch={branch} key={i} />
          ))}
        </section>
      )}
      {pendingPaths.length > 0 && (
        <details className='surface px-3'>
          <summary className={summary}>
            미해결 경로 {pendingPaths.length}건
          </summary>
          {pendingPaths.map(({key, reason, nextQuestion}, i) => (
            <div className='separated py-3' key={i}>
              <div className='secondary'>{key}</div>
              <div>{reason}</div>
              <div>{nextQuestion}</div>
            </div>
          ))}
        </details>
      )}
      <details className='secondary'>
        <summary className={summary}>이번 요청 정보</summary>
        <div>
          {catalog} · 세대 {generationId} · 실행 {runId}
        </div>
        <div>
          자료 확인 {sourceKnownAt} · 탐색 기준 시각 {knownAt}
        </div>
        {previousRunId && (
          <div>
            이전 실행 {previousRunId} · {changeReason}
          </div>
        )}
      </details>
    </div>
  )
}
export default ReviewResults
