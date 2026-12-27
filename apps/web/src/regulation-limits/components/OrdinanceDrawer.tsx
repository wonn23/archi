import {ExclamationCircleOutlined, InfoCircleOutlined} from '@ant-design/icons'
import type {RegulationRuleVerificationStatus} from '@archi/types'
import {Button, Drawer, Typography} from 'antd'
import type {ReactNode} from 'react'
import {legalDrawerClassNames} from '@/components/legalDrawer'
import LawText from '@/land/components/LawText'
import {isTextTable} from '@/land/lawText'
import {lawArticleUrl} from '@/regulation-limits/lawLink'
import ArticleText from './ArticleText'
import LawArticleLink from './LawArticleLink'

export const VerificationChip = ({
  status,
}: {
  status: RegulationRuleVerificationStatus
}) => {
  const draft = status === '초안'
  const Icon = draft ? ExclamationCircleOutlined : InfoCircleOutlined
  return (
    <span
      className='review-chip inline-flex items-center gap-1.5 whitespace-nowrap px-2 py-0.5'
      data-tone={draft ? 'warning' : 'info'}
    >
      <Icon aria-hidden='true' />
      {status === '원문대조' ? '원문 대조' : status}
    </span>
  )
}

interface OrdinanceSourceProps {
  title: string
  article: string
  sourceUrl: string
  sourceText: string | {label: string; text: string}[]
  effectiveFrom: string
  effectiveTo: string | null
  promulgationNo?: string
  isOrdinance: boolean
}

export const OrdinanceSource = ({
  title,
  article,
  sourceUrl,
  sourceText,
  effectiveFrom,
  effectiveTo,
  promulgationNo,
  isOrdinance,
}: OrdinanceSourceProps) => {
  const reference = {title, article, isOrdinance, promulgationNo, sourceUrl}
  const officialUrl = lawArticleUrl(reference) ?? sourceUrl
  return (
    <section>
      <h3 className='section-title strong m-0 mb-1'>
        <LawArticleLink {...reference} />
      </h3>
      <div className='secondary mb-3 flex flex-wrap items-center gap-x-3 gap-y-1'>
        {promulgationNo && <span>공포번호 {promulgationNo}</span>}
        <span>시행일 {effectiveFrom}</span>
        {effectiveTo && <span>종료일 {effectiveTo}</span>}
        {officialUrl && (
          <Typography.Link href={officialUrl} target='_blank' rel='noreferrer'>
            공식 원문 ↗
          </Typography.Link>
        )}
      </div>
      <div className='surface p-3 min-[841px]:p-4'>
        {typeof sourceText === 'string' && (
          <div className='secondary strong mb-2'>근거 조문 발췌</div>
        )}
        {Array.isArray(sourceText) ? (
          sourceText.map(({label, text}) => (
            <div className='separated py-3 first:pt-0 last:pb-0' key={label}>
              <div className='secondary strong mb-2'>{label}</div>
              {text.trim() ? (
                <LawText text={text} />
              ) : (
                <div className='secondary'>저장된 발췌문이 없습니다.</div>
              )}
            </div>
          ))
        ) : !sourceText.trim() ? (
          <div className='secondary'>저장된 발췌문이 없습니다.</div>
        ) : isTextTable(sourceText) ? (
          <LawText text={sourceText} />
        ) : (
          <div className='law-body'>
            <ArticleText text={sourceText} />
          </div>
        )}
      </div>
    </section>
  )
}

interface OrdinanceDrawerProps {
  title: string
  open: boolean
  onClose: () => void
  onAfterClose: () => void
  children: ReactNode
}

const OrdinanceDrawer = ({
  title,
  open,
  onClose,
  onAfterClose,
  children,
}: OrdinanceDrawerProps) => (
  <Drawer
    title={title}
    size='min(540px, 100vw)'
    placement='right'
    open={open}
    onClose={onClose}
    focusable={{focusTriggerAfterClose: false}}
    afterOpenChange={(visible) => {
      if (!visible) onAfterClose()
    }}
    destroyOnHidden
    classNames={legalDrawerClassNames}
    extra={
      <Button className='max-[841px]:min-h-11' onClick={onClose}>
        목록으로 복귀
      </Button>
    }
  >
    {children}
  </Drawer>
)

export default OrdinanceDrawer
