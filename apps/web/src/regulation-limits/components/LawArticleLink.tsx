import {Typography} from 'antd'
import type {FunctionComponent} from 'react'
import {formatArticle, lawArticleUrl} from '@/regulation-limits/lawLink'

interface LawArticleLinkProps {
  /** 법령명 또는 조례명 */
  title: string
  /** 조문(예: '제38조제1항제3호'). 띄어 써서 보여 준다. */
  article: string
  isOrdinance?: boolean
  /** 조례의 공포번호. 같은 이름의 조례가 여러 지자체에 있어 조례 링크를 구분하는 데 쓴다. */
  promulgationNo?: string
  /** true면 법령·조례명을 빼고 조문('제54조 제19호')만 보여 준다. 링크 주소에는 그대로 쓴다. */
  hideTitle?: boolean
  /** 조 번호를 읽지 못할 때 쓰는 주소 */
  fallbackUrl?: string
}

/** '건축법 제38조 제1항 제3호'를 해당 조문으로 바로 가는 법제처 링크로 보여 준다. */
const LawArticleLink: FunctionComponent<LawArticleLinkProps> = ({
  title,
  article,
  isOrdinance,
  promulgationNo,
  hideTitle,
  fallbackUrl,
}) => {
  const href =
    lawArticleUrl(title, article, isOrdinance, promulgationNo) ?? fallbackUrl
  const text = hideTitle
    ? formatArticle(article)
    : `${title} ${formatArticle(article)}`
  if (!href) return <>{text}</>
  return (
    <Typography.Link
      href={href}
      aria-label={hideTitle ? `${title} ${text}` : undefined}
      target='_blank'
      rel='noreferrer'
    >
      {text}
    </Typography.Link>
  )
}

export default LawArticleLink
