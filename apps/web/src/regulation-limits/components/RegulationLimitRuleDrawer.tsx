import {ExclamationCircleOutlined, InfoCircleOutlined} from '@ant-design/icons'
import type {RegulationLimitRuleRow} from '@archi/types'
import {Button, Drawer, Typography} from 'antd'
import LawText from '@/land/components/LawText'
import {isTextTable} from '@/land/lawText'
import {stripOuterParentheses} from '@/regulation-limits/conditionNote'
import {formatArticle, lawArticleUrl} from '@/regulation-limits/lawLink'
import {provisoText} from '@/regulation-limits/provisoText'
import ArticleText from './ArticleText'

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
  const draft = verificationStatus === '초안'
  const StatusIcon = draft ? ExclamationCircleOutlined : InfoCircleOutlined
  const officialUrl =
    sourceUrl ||
    lawArticleUrl(sourceTitle, sourceArticle, authorityLevel === '조례')

  return (
    <div className='rule-evidence flex min-w-0 flex-col gap-5'>
      <section>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
          <span className='secondary'>
            {jurisdiction} · {authorityLevel}
          </span>
          <span
            className='review-chip inline-flex items-center gap-1.5 px-2 py-0.5'
            data-tone={draft ? 'warning' : 'info'}
          >
            <StatusIcon aria-hidden='true' />
            {verificationStatus === '원문대조'
              ? '원문 대조'
              : verificationStatus}
          </span>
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

      <section>
        <h3 className='section-title strong m-0 mb-1'>
          {sourceTitle} {formatArticle(sourceArticle)}
        </h3>
        <div className='secondary mb-3 flex flex-wrap items-center gap-x-3 gap-y-1'>
          <span>시행일 {effectiveFrom}</span>
          {effectiveTo && <span>종료일 {effectiveTo}</span>}
          {officialUrl && (
            <Typography.Link
              href={officialUrl}
              target='_blank'
              rel='noreferrer'
            >
              공식 원문 ↗
            </Typography.Link>
          )}
        </div>
        <div className='surface p-3 min-[841px]:p-4'>
          <div className='secondary strong mb-2'>근거 조문 발췌</div>
          {sourceText.trim() ? (
            isTextTable(sourceText) ? (
              <LawText text={sourceText} />
            ) : (
              <div className='law-body'>
                <ArticleText text={sourceText} />
              </div>
            )
          ) : (
            <div className='secondary'>저장된 발췌문이 없습니다.</div>
          )}
        </div>
      </section>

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
  <Drawer
    title={`${rule?.authorityLevel ?? '조례'} 근거 대조`}
    size='min(540px, 100vw)'
    placement='right'
    open={open && !!rule}
    onClose={onClose}
    destroyOnHidden
    classNames={{
      section: 'legal-drawer',
      header: 'max-[841px]:px-3',
      body: 'max-[841px]:p-3',
    }}
    extra={
      <Button className='max-[841px]:min-h-11' onClick={onClose}>
        목록으로 복귀
      </Button>
    }
  >
    {rule && <RegulationLimitEvidence rule={rule} />}
  </Drawer>
)
export default RegulationLimitRuleDrawer
