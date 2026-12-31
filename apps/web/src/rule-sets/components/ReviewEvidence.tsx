import type {RuleRow, RuleSetBasisText} from '@archi/types'
import {Button} from 'antd'
import {useState} from 'react'
import LawText from '@/land/components/LawText'
import {isTextTable} from '@/land/lawText'
import {QueryState} from '@/land/components/QueryState'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import {
  normalizeText,
  numericCandidates,
  reviewLabels,
} from '@/rule-sets/individualReview'
import {useReviewEventsQuery} from '@/rule-sets/ruleSets.queries'

const Highlight = ({text, values}: {text: string; values: string[]}) => {
  if (isTextTable(text)) return <LawText text={text} />
  const terms = numericCandidates(text)
  const pieces = []
  let start = 0
  for (const term of terms) {
    const index = text.indexOf(term, start)
    const possible = values.includes(normalizeText(term))
    pieces.push(
      text.slice(start, index),
      <mark key={index} className={possible ? '' : 'review-difference'}>
        {term}
      </mark>,
    )
    start = index + term.length
  }
  return (
    <div className='law-body whitespace-pre-wrap'>
      {pieces}
      {text.slice(start)}
    </div>
  )
}

export const ReviewHistory = ({
  id,
  reviewKey,
}: {
  id: string
  reviewKey: string
}) => {
  const [session, setSession] = useState('')
  const query = useReviewEventsQuery(id, reviewKey, session)
  return (
    <div>
      <Button
        disabled={!reviewKey}
        aria-expanded={!!session}
        onClick={() => setSession(session ? '' : crypto.randomUUID())}
      >
        검수 이력
      </Button>
      {session && (
        <QueryState query={query} title='검수 이력'>
          {(events) => (
            <>
              {!events.length && '검수 이력이 없습니다.'}
              {events.map(
                ({
                  version,
                  status,
                  previousStatus,
                  checkedAt,
                  checkedBy,
                  reason,
                  basisIds,
                }) => (
                  <div className='separated py-2' key={version}>
                    v{version} · {reviewLabels[previousStatus]} →{' '}
                    {reviewLabels[status]} · {checkedBy} ·{' '}
                    {toSeoulDateTime(checkedAt)}
                    <div>{reason}</div>근거 {basisIds.join(', ')}
                  </div>
                ),
              )}
            </>
          )}
        </QueryState>
      )}
    </div>
  )
}

const BasisContext = ({text, quote}: {text: string; quote: string}) => {
  const index = text.indexOf(quote)
  const plainTable = isTextTable(text)
  const noMatch = !quote || index < 0 || index !== text.lastIndexOf(quote)
  if (plainTable || noMatch) return <LawText text={text} />
  return (
    <div className='law-body whitespace-pre-wrap'>
      {text.slice(0, index)}
      <mark>{quote}</mark>
      {text.slice(index + quote.length)}
    </div>
  )
}

export const ReviewEvidence = ({
  row,
  basis,
  compact = false,
}: {
  row: RuleRow
  compact?: boolean
  basis: RuleSetBasisText[]
}) => {
  const {
    sourceTitle,
    sourceArticle,
    sourceUrl,
    sourceText,
    authorityLevel,
    promulgationNo,
    review,
    conditions,
    values,
  } = row
  const terms = numericCandidates([...values, ...conditions].join(' ')).map(
    normalizeText,
  )
  const found = numericCandidates(sourceText).map(normalizeText)
  const absent = terms.filter((term) => !found.includes(term))
  return (
    <section className='min-w-0 flex flex-col gap-2'>
      {!compact && (
        <h3
          className='section-title strong m-0 scroll-mt-36'
          id='review-source'
          tabIndex={-1}
        >
          원문 발췌
        </h3>
      )}
      <LawArticleLink
        hideTitle={compact}
        title={sourceTitle}
        article={sourceArticle}
        isOrdinance={authorityLevel === '조례'}
        promulgationNo={promulgationNo}
        sourceUrl={sourceUrl}
      />
      {absent.length > 0 && (
        <span className='secondary strong'>
          발췌에서 같은 표기를 찾지 못함 · {absent.join(', ')}
        </span>
      )}
      <div
        className='min-w-0 max-h-[40vh] overflow-auto'
        tabIndex={0}
        role='region'
        aria-label='원문 발췌'
      >
        <Highlight
          text={
            sourceText ||
            '발췌문이 없습니다. 공식 원문을 확인하고 판단을 보류하세요.'
          }
          values={terms}
        />
      </div>
      {!compact && terms.length > 0 && (
        <span className='secondary'>
          강조는 수치 후보입니다. 단위·비교 조건과 단서, 별표 행은 원문에서 직접
          확인하세요.
        </span>
      )}
      {review?.basisIds.map((id) => {
        const item = basis.find((entry) => entry.id === id)
        return (
          <details key={id}>
            <summary>
              전체 근거 · {item?.sourceTitle} {item?.article}
            </summary>
            <BasisContext text={item?.text || '원문 누락'} quote={sourceText} />
          </details>
        )
      })}
      {review?.pendingBasisIds?.map((id) => {
        const item = basis.find((entry) => entry.id === id)
        return (
          <details key={'pending-' + id}>
            <summary>
              시행 예정 전체 근거 · {item?.sourceTitle} {item?.article}
            </summary>
            <LawText text={item?.text || '원문 누락'} />
          </details>
        )
      })}
    </section>
  )
}
