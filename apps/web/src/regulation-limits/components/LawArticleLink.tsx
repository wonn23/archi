import {Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {formatArticle, lawArticleUrl} from '@/regulation-limits/lawLink'

interface LawArticleLinkProps {
  /** 법령명 또는 조례명 */
  title: string
  /** 조문(예: '제38조제1항제3호'). 띄어 써서 보여 준다. */
  article: string
  isOrdinance?: boolean
  /** 조 번호를 읽지 못할 때 쓰는 주소 */
  fallbackUrl?: string
}

/** '건축법 제38조 제1항 제3호'를 해당 조문으로 바로 가는 법제처 링크로 보여 준다. */
const LawArticleLink: FunctionComponent<LawArticleLinkProps> = ({
  title,
  article,
  isOrdinance,
  fallbackUrl,
}) => {
  const href = lawArticleUrl(title, article, isOrdinance) ?? fallbackUrl
  const text = `${title} ${formatArticle(article)}`
  if (!href) return <>{text}</>
  return (
    <Typography.Link href={href} target='_blank' rel='noreferrer'>
      {text}
    </Typography.Link>
  )
}

export default LawArticleLink
