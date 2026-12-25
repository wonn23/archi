import type {BuildingOrdinanceClauseRow} from '@archi/types'
import {Alert} from 'antd'
import {clauseLabel} from '@/regulation-limits/clauseFilters'
import {splitProvision} from '@/regulation-limits/lawLink'
import ClauseStructure from './ClauseStructure'
import LawArticleLink from './LawArticleLink'
import OrdinanceDrawer, {
  OrdinanceSource,
  VerificationChip,
} from './OrdinanceDrawer'

interface BuildingOrdinanceClauseDrawerProps {
  open: boolean
  clause?: BuildingOrdinanceClauseRow
  onClose: () => void
}

export const BuildingOrdinanceEvidence = ({
  clause,
}: {
  clause: BuildingOrdinanceClauseRow
}) => {
  const {
    jurisdiction,
    metric,
    kind,
    obligation,
    verificationStatus,
    extractedBy,
    citesRepealedProvision,
    ordinanceTitle,
    article,
    promulgationNo,
    effectiveFrom,
    effectiveTo,
    sourceUrl,
    sourceText,
    delegatedBy,
    note,
  } = clause

  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-5'>
      <section>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
          <span className='secondary'>{jurisdiction}</span>
          <VerificationChip status={verificationStatus} />
        </div>
        <h2 className='section-title strong m-0'>{clauseLabel(metric)}</h2>
        <div className='secondary mt-1'>
          {clauseLabel(kind)} · {obligation} · {extractedBy} 추출
        </div>
      </section>
      {citesRepealedProvision && (
        <Alert
          type='warning'
          showIcon
          title='삭제된 조문을 인용합니다.'
          description='위임 근거와 조례의 개정 여부를 확인하세요.'
        />
      )}
      <ClauseStructure clause={clause} />
      <OrdinanceSource
        title={ordinanceTitle}
        article={article}
        isOrdinance
        promulgationNo={promulgationNo}
        effectiveFrom={effectiveFrom}
        effectiveTo={effectiveTo}
        sourceUrl={sourceUrl}
        sourceText={sourceText}
      />
      <section>
        <h3 className='strong m-0 mb-1'>위임 근거</h3>
        {delegatedBy.length > 0 ? (
          <ul className='m-0 list-none space-y-1 p-0'>
            {delegatedBy.map((provision, index) => {
              const parts = splitProvision(provision)
              return (
                <li key={index}>
                  {parts ? <LawArticleLink {...parts} /> : provision}
                </li>
              )
            })}
          </ul>
        ) : (
          <span className='secondary'>등록된 위임 근거가 없습니다.</span>
        )}
      </section>
      {note && (
        <section>
          <h3 className='strong m-0 mb-1'>비고</h3>
          <div className='secondary whitespace-pre-wrap'>{note}</div>
        </section>
      )}
    </div>
  )
}

const BuildingOrdinanceClauseDrawer = ({
  open,
  clause,
  onClose,
}: BuildingOrdinanceClauseDrawerProps) => (
  <OrdinanceDrawer
    title='조례 근거 대조'
    open={open && !!clause}
    onClose={onClose}
  >
    {clause && <BuildingOrdinanceEvidence clause={clause} />}
  </OrdinanceDrawer>
)
export default BuildingOrdinanceClauseDrawer
