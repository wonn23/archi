import {Fragment, type FunctionComponent} from 'react'
import {isTextTable, splitLawText} from '@/land/lawText'

interface LawTextProps {
  text: string
  variant?: 'law' | 'body'
  className?: string
}

/**
 * 법령 글을 보여 준다. 별표 같은 글자 그림 표는 줄을 바꾸지 않고 고정폭 글꼴(D2Coding)로 그려 칸을 맞추고, 넘치면 가로로 스크롤한다.
 * 상자 문자는 가로로 두 배 늘려 그리고, 늘어난 만큼 뒤에 공백을 두어 다음 글자를 민다(transform은 자리를 차지하지 않으므로).
 */
const LawText: FunctionComponent<LawTextProps> = ({
  text,
  variant = 'law',
  className = '',
}) => {
  if (!isTextTable(text)) {
    const textClass = variant === 'law' ? 'law-body' : 'break-keep'
    return (
      <div className={`${textClass} whitespace-pre-wrap ${className}`}>
        {text}
      </div>
    )
  }

  return (
    <div
      role='region'
      aria-label='법령 별표'
      tabIndex={0}
      className={`overflow-x-auto ${className}`}
    >
      <div className='w-max whitespace-pre law-table'>
        {splitLawText(text).map((part, index) => {
          if (part.kind === 'text')
            return <Fragment key={index}>{part.text}</Fragment>
          if (part.kind === 'narrow') {
            return (
              <span key={index} className='inline-block w-[2ch] text-center'>
                {part.text}
              </span>
            )
          }
          return (
            <Fragment key={index}>
              <span className='inline-block law-line'>{part.text}</span>
              {' '.repeat(part.text.length)}
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}

export default LawText
