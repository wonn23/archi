import type {ParkingRequirementRuleRow} from '@archi/types'
import OrdinanceDrawer, {
  OrdinanceSource,
  VerificationChip,
} from '@/regulation-limits/components/OrdinanceDrawer'

interface ParkingRequirementRuleDrawerProps {
  rule?: ParkingRequirementRuleRow
  open: boolean
  onClose: () => void
}

export const ParkingRequirementEvidence = ({
  rule,
}: {
  rule: ParkingRequirementRuleRow
}) => {
  const {
    jurisdiction,
    region,
    authorityLevel,
    verificationStatus,
    uses,
    excludedUses,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    promulgationNo,
    effectiveFrom,
    effectiveTo,
    facilityText,
    criteriaText,
  } = rule
  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-5'>
      <section>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
          <span className='secondary'>
            {jurisdiction} · {authorityLevel}
          </span>
          <VerificationChip status={verificationStatus} />
        </div>
        <h2 className='section-title strong m-0'>부설주차장 설치기준</h2>
        <dl className='review-body mt-3 mb-0 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-3 p-3 min-[841px]:p-4'>
          <dt className='secondary'>구역</dt>
          <dd className='m-0'>{region === '전체' ? '전체 구역' : region}</dd>
          <dt className='secondary'>등록 용도</dt>
          <dd className='m-0'>{uses.join(', ') || '등록된 용도 없음'}</dd>
          <dt className='secondary'>제외 용도</dt>
          <dd className='m-0'>
            {excludedUses.join(', ') || '등록된 제외 용도 없음'}
          </dd>
        </dl>
      </section>
      <OrdinanceSource
        title={sourceTitle}
        article={sourceArticle}
        isOrdinance={authorityLevel === '조례'}
        promulgationNo={promulgationNo}
        effectiveFrom={effectiveFrom}
        effectiveTo={effectiveTo}
        sourceUrl={sourceUrl}
        sourceText={[
          {label: '시설물 원문', text: facilityText},
          {label: '설치기준 원문', text: criteriaText},
        ]}
      />
    </div>
  )
}

const ParkingRequirementRuleDrawer = ({
  rule,
  open,
  onClose,
}: ParkingRequirementRuleDrawerProps) => (
  <OrdinanceDrawer
    title={`${rule?.authorityLevel ?? '조례'} 근거 대조`}
    open={open && !!rule}
    onClose={onClose}
  >
    {rule && <ParkingRequirementEvidence rule={rule} />}
  </OrdinanceDrawer>
)

export default ParkingRequirementRuleDrawer
