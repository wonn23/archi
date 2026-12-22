import {Button} from 'antd'
import {type FunctionComponent, useState} from 'react'
import {
  type ArticleLevel,
  splitArticleText,
} from '@/regulation-limits/articleText'

interface ArticleTextProps {
  /** 조문 본문 */
  text: string
  /** 처음에 보여 줄 줄 수. 줄이 이보다 많으면 '전문 보기'로 펼친다. 없으면 모두 보여 준다. */
  collapsedLines?: number
}

/**
 * 항·호·목은 들여쓰기로 구분한다.
 * 줄은 <p>가 아니라 <div>로 그린다. antd reset.css가 p에 아래 여백(1em)을 주는데 tailwind 유틸리티(@layer)보다 우선해 m-0이 먹지 않기 때문이다.
 */
const INDENT: Record<ArticleLevel, string> = {
  0: '',
  1: 'pl-4',
  2: 'pl-8',
}

/** 조문 본문을 항·호·목 줄로 나눠 보여 준다. */
const ArticleText: FunctionComponent<ArticleTextProps> = ({
  text,
  collapsedLines,
}) => {
  const [expanded, setExpanded] = useState(false)
  const lines = splitArticleText(text)
  const isCollapsible =
    collapsedLines !== undefined && lines.length > collapsedLines
  const shown =
    isCollapsible && !expanded ? lines.slice(0, collapsedLines) : lines

  return (
    <div className='text-sm leading-relaxed text-gray-700'>
      {shown.map(({level, text: line}, index) => (
        <div key={index} className={INDENT[level]}>
          {line}
        </div>
      ))}
      {isCollapsible && (
        // 링크가 아니라 버튼이라 키보드로 포커스하고 누를 수 있다.
        <Button
          type='link'
          size='small'
          className='px-0'
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? '접기' : '전문 보기'}
        </Button>
      )}
    </div>
  )
}

export default ArticleText
