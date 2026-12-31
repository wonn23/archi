import styles from './ReviewGroups.module.css'
import {ReadOutlined} from '@ant-design/icons'
import {Button, Drawer} from 'antd'
import {useState} from 'react'
import {legalDrawerClassNames} from '@/components/legalDrawer'
import {formatArticle} from '@/regulation-limits/lawLink'
import ArticleText from '@/regulation-limits/components/ArticleText'
import SourceLinks from './SourceLinks'
import LawText from '@/land/components/LawText'
import {isTextTable} from '@/land/lawText'

interface EvidenceDrawerProps {
  title: string
  article: string
  effectiveFrom: string
  url: string
  text: string
  jurisdiction: string | null
  isOrdinance: boolean
}

/** 근거 자료가 발췌문일 수 있으므로 공식 원문으로 이동할 경로를 함께 제공한다. */
const EvidenceDrawer = ({
  title,
  article,
  effectiveFrom,
  url,
  text,
  jurisdiction,
  isOrdinance,
}: EvidenceDrawerProps) => {
  const [open, setOpen] = useState(false)
  const name = `${title} ${formatArticle(article)}`
  const reference = {title, article, isOrdinance, sourceUrl: url}
  return (
    <>
      <Button
        className={styles.sourceOpen}
        icon={<ReadOutlined aria-hidden='true' />}
        color='primary'
        variant='outlined'
        aria-expanded={open}
        aria-label={`${name} 근거 보기`}
        aria-haspopup='dialog'
        onClick={() => setOpen(true)}
      >
        근거 보기
      </Button>
      <Drawer
        title='근거 자료'
        classNames={legalDrawerClassNames}
        size='min(540px, 100vw)'
        open={open}
        onClose={() => setOpen(false)}
        destroyOnHidden
        extra={<Button onClick={() => setOpen(false)}>검토로 복귀</Button>}
      >
        <div className='flex flex-wrap items-baseline gap-x-3'>
          <h3 className='section-title strong m-0'>{title}</h3>
          <SourceLinks {...reference} />
        </div>
        <div className='secondary mt-2 mb-5 flex flex-wrap gap-3'>
          <span>관할 {jurisdiction || '확인 필요'}</span>
          <span>시행 {effectiveFrom}</span>
        </div>
        <div className='law-body'>
          {isTextTable(text) ? (
            <LawText text={text} />
          ) : (
            <ArticleText text={text} />
          )}
        </div>
      </Drawer>
    </>
  )
}
export default EvidenceDrawer
