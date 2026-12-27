import {Typography} from 'antd'
import {articleParts, type LawReference} from '@/regulation-limits/lawLink'

/** 법령명 옆에 두는 조문·별표 링크. 조문 표기가 없으면 저장된 원문 주소로 보낸다. */
const SourceLinks = (reference: LawReference) => {
  const {title, sourceUrl} = reference
  const parts = articleParts(reference)
  if (!parts.length && !sourceUrl) return null
  const links = parts.length ? parts : [{text: '공식 원문', href: null}]
  return (
    <div className='flex min-w-0 flex-wrap gap-x-4'>
      {links.map(({text, href}, index) => {
        const url = href ?? sourceUrl
        return url ? (
          <Typography.Link
            key={index}
            className='source-link py-1'
            href={url}
            target='_blank'
            rel='noreferrer'
            aria-label={`${title} ${text} (법제처, 새 탭)`}
          >
            {text}
            <span aria-hidden='true'>&nbsp;↗</span>
          </Typography.Link>
        ) : (
          <span key={index} className='py-1'>
            {text}
          </span>
        )
      })}
    </div>
  )
}
export default SourceLinks
