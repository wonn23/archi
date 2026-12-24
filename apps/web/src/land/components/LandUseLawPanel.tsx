import type {LandUseLaw} from '@archi/types'
import {Button} from 'antd'
import {type FunctionComponent, useMemo, useState} from 'react'
import {groupLandUseLaws, type LawArticle} from '@/land/landUseLawGroups'
import LawText from './LawText'

interface LandUseLawPanelProps {
  data: LandUseLaw[]
}

// 표기 순서(1 조, 2 항, 3 호, 4 목, 5 목의 하위)만큼 들여 쓴다.
const LEVEL_INDENT: Record<string, string> = {
  '2': 'pl-4',
  '3': 'pl-8',
  '4': 'pl-12',
  '5': 'pl-16',
}

/** 조문 한 줄. 누르면 아래에 상세 조문을 펼치고, 다시 누르면 접는다. */
const ArticleItem: FunctionComponent<{article: LawArticle}> = ({article}) => {
  const {lawName, label, isOrdinance, href, lines} = article
  const [open, setOpen] = useState(false)
  return (
    <li>
      <button
        type='button'
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className='cursor-pointer border-0 bg-transparent p-0 text-left text-inherit [font:inherit] hover:underline focus-visible:underline'
      >
        {lawName && (
          <span className={isOrdinance ? 'text-blue-800' : undefined}>
            {lawName}{' '}
          </span>
        )}
        {label}
      </button>
      {open && (
        <div className='my-2 border border-solid border-gray-300 p-4'>
          <div className='flex flex-col gap-1'>
            {lines.map(({lawFullCd, lawLevel, lawContents}, index) => (
              <LawText
                key={`${lawFullCd}-${index}`}
                text={lawContents}
                className={LEVEL_INDENT[lawLevel]}
              />
            ))}
          </div>
          {href && (
            <div className='mt-3 text-right'>
              <Button size='small' href={href} target='_blank' rel='noreferrer'>
                법령정보센터 바로가기
              </Button>
            </div>
          )}
        </div>
      )}
    </li>
  )
}

/** 토지이음처럼 지역지구마다 관련 조문을 한 줄씩 보여 준다. */
const LandUseLawPanel: FunctionComponent<LandUseLawPanelProps> = ({data}) => {
  const zones = useMemo(() => groupLandUseLaws(data), [data])
  return (
    <div className='flex flex-col gap-6'>
      {zones.map(({ucode, uname, articles}) => (
        <section key={ucode}>
          <div className='mb-1 font-medium text-red-600'>{uname}</div>
          <ul className='!m-0 flex list-none flex-col gap-1 p-0'>
            {articles.map((article) => (
              <ArticleItem key={article.key} article={article} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default LandUseLawPanel
