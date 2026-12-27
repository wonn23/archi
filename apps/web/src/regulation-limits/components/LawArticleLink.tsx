import {Typography} from 'antd'
import {Fragment, type FunctionComponent} from 'react'
import {articleParts, type LawReference} from '@/regulation-limits/lawLink'

interface LawArticleLinkProps extends LawReference {
  /** true면 법령·조례명을 빼고 조문('제54조 제19호')만 보여 준다. 링크 주소에는 그대로 쓴다. */
  hideTitle?: boolean
}

/**
 * '건축법 제38조 제1항 제3호'를 해당 조문으로 바로 가는 법제처 링크로 보여 준다. 별표는 별표 본문을 연다.
 * 조도 별표도 아닌 표기는 저장된 원문 주소로 보낸다.
 */
const LawArticleLink: FunctionComponent<LawArticleLinkProps> = ({
  hideTitle,
  ...reference
}) => {
  const {title, sourceUrl} = reference
  return (
    <span>
      {articleParts(reference).map((part, index) => {
        const {text, separator, href} = part
        const url = href ?? sourceUrl
        const label = hideTitle || index > 0 ? text : `${title} ${text}`
        return (
          <Fragment key={index}>
            {separator}
            {url ? (
              <Typography.Link
                href={url}
                aria-label={label === text ? `${title} ${text}` : undefined}
                target='_blank'
                rel='noreferrer'
              >
                {label}
              </Typography.Link>
            ) : (
              label
            )}
          </Fragment>
        )
      })}
    </span>
  )
}

export default LawArticleLink
