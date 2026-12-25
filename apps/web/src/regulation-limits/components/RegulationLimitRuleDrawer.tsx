import type {RegulationLimitRuleRow} from '@archi/types'
import LawText from '@/land/components/LawText'
import {stripOuterParentheses} from '@/regulation-limits/conditionNote'
import {provisoText} from '@/regulation-limits/provisoText'
import OrdinanceDrawer, {
  OrdinanceSource,
  VerificationChip,
} from './OrdinanceDrawer'

interface RegulationLimitRuleDrawerProps {
  open: boolean
  rule?: RegulationLimitRuleRow
  onClose: () => void
}

export const RegulationLimitEvidence = ({
  rule,
}: {
  rule: RegulationLimitRuleRow
}) => {
  const {
    jurisdiction,
    zoningDistrict,
    authorityLevel,
    metric,
    maxPercent,
    minPercent,
    conditionNote,
    provisos,
    verificationStatus,
    sourceTitle,
    sourceArticle,
    sourceUrl,
    sourceText,
    effectiveFrom,
    effectiveTo,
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
        <h2 className='section-title strong m-0'>
          {zoningDistrict} {metric}
        </h2>
        <dl className='review-body mt-3 mb-0 grid grid-cols-2 gap-4 p-4'>
          <div>
            <dt className='secondary'>상한</dt>
            <dd className='metric-value m-0 mt-1'>{maxPercent}%</dd>
          </div>
          <div>
            <dt className='secondary'>하한</dt>
            <dd className='metric-value m-0 mt-1'>
              {minPercent === null ? '—' : `${minPercent}%`}
            </dd>
          </div>
          {conditionNote && (
            <div className='col-span-2'>
              <dt className='secondary'>적용 조건</dt>
              <dd className='m-0 mt-1'>
                {stripOuterParentheses(conditionNote)}
              </dd>
            </div>
          )}
        </dl>
      </section>

      <OrdinanceSource
        title={sourceTitle}
        article={sourceArticle}
        isOrdinance={authorityLevel === '조례'}
        sourceUrl={sourceUrl}
        sourceText={sourceText}
        effectiveFrom={effectiveFrom}
        effectiveTo={effectiveTo}
      />

      {provisos.length > 0 && (
        <section>
          <h3 className='section-title strong m-0'>단서 {provisos.length}건</h3>
          <ol className='m-0 list-none p-0'>
            {provisos.map((proviso, index) => {
              const {kind, sourceText: text} = proviso
              const guide = provisoText(proviso)
              return (
                <li className='separated flex flex-col gap-1 py-3' key={index}>
                  <span className='strong'>
                    {index + 1}.{' '}
                    {kind === '한도변경' ? '한도 변경' : '적용 제외'}
                  </span>
                  <span>{guide}</span>
                  {text &&
                    !sourceText.includes(text) &&
                    !guide.includes(text) && (
                      <LawText className='mt-1' text={text} />
                    )}
                </li>
              )
            })}
          </ol>
        </section>
      )}
    </div>
  )
}

const RegulationLimitRuleDrawer = ({
  open,
  rule,
  onClose,
}: RegulationLimitRuleDrawerProps) => (
  <OrdinanceDrawer
    title={`${rule?.authorityLevel ?? '조례'} 근거 대조`}
    open={open && !!rule}
    onClose={onClose}
  >
    {rule && <RegulationLimitEvidence rule={rule} />}
  </OrdinanceDrawer>
)
export default RegulationLimitRuleDrawer
