import RuleSetStatusChip from '@/rule-sets/components/RuleSetStatusChip'
import type {RuleRow} from '@archi/types'
import ArchiAlert from '@/components/ArchiAlert'
import {
  OrdinanceSource,
  VerificationChip,
} from '@/regulation-limits/components/OrdinanceDrawer'
import {RuleRowContent} from './RuleRowContent'

const RuleRowEvidence = ({row}: {row: RuleRow}) => {
  const {
    jurisdiction,
    authorityLevel,
    verificationStatus,
    review,
    category,
    revisionNote,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    sourceText,
    promulgationNo,
    effectiveFrom,
    effectiveTo,
  } = row
  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-5'>
      <section>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
          <span className='secondary'>
            {jurisdiction} · {authorityLevel}
          </span>
          {review ? (
            <RuleSetStatusChip status={review.status} />
          ) : (
            <VerificationChip status={verificationStatus} />
          )}
        </div>
        <h2 className='section-title strong m-0 mb-3'>{category}</h2>
        <RuleRowContent row={row} />
      </section>
      {revisionNote && (
        <ArchiAlert
          type='warning'
          title='근거 조문 변경'
          description={revisionNote}
        />
      )}
      <OrdinanceSource
        title={sourceTitle}
        article={sourceArticle}
        isOrdinance={authorityLevel === '조례'}
        promulgationNo={promulgationNo}
        effectiveFrom={effectiveFrom}
        effectiveTo={effectiveTo}
        sourceUrl={sourceUrl}
        sourceText={sourceText}
      />
    </div>
  )
}

export default RuleRowEvidence
