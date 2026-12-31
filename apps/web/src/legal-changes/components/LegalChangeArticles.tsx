import styles from '@/admin/Admin.module.css'
import type {LegalChange, LegalChangeArticleText} from '@archi/types'
import {Button, Select} from 'antd'
import {useLayoutEffect, useRef} from 'react'
import {useLocation, useSearchParams} from 'react-router'
import {partition} from 'lodash'
import LawText from '@/land/components/LawText'
import {QueryState} from '@/land/components/QueryState'
import {useLegalChangeDetailQuery} from '@/legal-changes/legalChanges.queries'
import {formatArticle} from '@/regulation-limits/lawLink'
import ChangeChip from './ChangeChip'

const tones = {추가: 'info', 수정: 'warning', 삭제: 'error'} as const

const ArticleText = ({item}: {item: LegalChangeArticleText}) => {
  const {article, kind, previousText, currentText} = item
  return (
    <section className='min-w-0'>
      <h3 className='change-article-title strong m-0 mb-2 flex flex-wrap items-center gap-2'>
        {formatArticle(article)}{' '}
        <ChangeChip tone={tones[kind]}>{kind}</ChangeChip>
      </h3>
      <div className='grid min-w-0 grid-cols-1 gap-3 min-[841px]:grid-cols-2 min-[1021px]:gap-4'>
        <div className='review-body min-w-0 p-3'>
          <div className='secondary strong mb-1'>개정 전</div>
          {previousText !== null ? (
            <LawText text={previousText} />
          ) : (
            <span className='secondary'>
              {kind === '추가' ? '신설 조문입니다.' : '이전 조문이 없습니다.'}
            </span>
          )}
        </div>
        <div className='review-body min-w-0 p-3'>
          <div className='accent strong mb-1'>개정 후</div>
          {currentText !== null ? (
            <LawText text={currentText} />
          ) : (
            <span className='secondary'>
              {kind === '삭제' ? '삭제된 조문입니다.' : '새 조문이 없습니다.'}
            </span>
          )}
        </div>
      </div>
    </section>
  )
}

const Comparison = ({
  articles,
  related,
}: {
  articles: LegalChangeArticleText[]
  related: Set<string>
}) => {
  const [params, setParams] = useSearchParams()
  const {state} = useLocation()
  const [matched, others] = partition(articles, (item) =>
    related.has(item.article),
  )
  const ordered = [...matched, ...others]
  const requested = params.get('article')
  const index = Math.max(
    0,
    ordered.findIndex((item) => item.article === requested),
  )
  const selected = ordered[index]
  const heading = useRef<HTMLHeadingElement>(null)
  const toc = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const current = toc.current?.querySelector<HTMLElement>(
      '[aria-current="true"]',
    )
    const nav = toc.current
    if (nav && current) nav.scrollTop = current.offsetTop - nav.clientHeight / 2
  }, [selected])
  const choose = (article: string) => {
    const next = new URLSearchParams(params)
    next.set('article', article)
    setParams(next, {replace: true, state})
    heading.current?.focus({preventScroll: true})
    heading.current?.scrollIntoView({block: 'start'})
  }
  const options = ordered.map(({article, kind}) => ({
    value: article,
    label:
      formatArticle(article) +
      ' · ' +
      kind +
      (related.has(article) ? ' · 규칙 관련' : ''),
  }))
  const step = (
    <div className='flex items-center gap-2'>
      <Button
        className='min-h-11'
        disabled={!index}
        onClick={() => choose(ordered[index - 1].article)}
      >
        이전 조문
      </Button>
      <span className='secondary' aria-live='polite'>
        {index + 1} / {ordered.length}
      </span>
      <Button
        className='min-h-11'
        disabled={index === ordered.length - 1}
        onClick={() => choose(ordered[index + 1].article)}
      >
        다음 조문
      </Button>
    </div>
  )
  return (
    <>
      <div className='flex items-center justify-between flex-wrap gap-2'>
        <h2
          className='section-title strong m-0 scroll-mt-4'
          tabIndex={-1}
          ref={heading}
        >
          개정 전후 대조 <span className='accent'>{ordered.length}개</span>
        </h2>
        {ordered.length > 1 && step}
      </div>
      {requested && requested !== selected.article && (
        <span role='status'>선택한 조문을 찾지 못해 첫 조문을 표시합니다.</span>
      )}
      <div className='grid min-w-0 gap-3 grid-cols-1 min-[1200px]:grid-cols-[164px_minmax(0,1fr)]'>
        <nav
          className='hidden min-[1200px]:flex flex-col sticky top-4 max-h-[72vh] overflow-y-auto self-start'
          aria-label='변경 조문 목차'
        >
          {options.map(({value}, i) => (
            <button
              key={value}
              type='button'
              className={`${styles.adminLink} text-left cursor-pointer min-h-11 flex flex-wrap items-center justify-between gap-1 px-2 py-2 shrink-0`}
              aria-current={value === selected.article ? 'true' : undefined}
              onClick={() => choose(value)}
            >
              <span>{formatArticle(value)}</span>
              <span className='caption'>
                {related.has(value) ? '규칙 관련 · ' : ''}
                {ordered[i].kind}
              </span>
            </button>
          ))}
        </nav>
        <div className='min-[1200px]:hidden min-w-0'>
          <Select
            aria-label='변경 조문 선택'
            className='w-full min-h-11'
            value={selected.article}
            options={options}
            onChange={choose}
          />
        </div>
        <ArticleText item={selected} />
      </div>
      {ordered.length > 1 && <div className='flex justify-end'>{step}</div>}
    </>
  )
}

const LegalChangeArticles = ({change}: {change: LegalChange}) => {
  const {id, rules, documentName} = change
  const query = useLegalChangeDetailQuery(id)
  const related = new Set(rules.flatMap(({changedArticles}) => changedArticles))
  return (
    <QueryState query={query} title={documentName + ' 개정 조문'}>
      {({articles}) =>
        articles.length ? (
          <Comparison articles={articles} related={related} />
        ) : (
          <div className='secondary'>
            대조할 조문이 없습니다. 부칙과 서식은 공식 원문에서 확인하세요.
          </div>
        )
      }
    </QueryState>
  )
}
export default LegalChangeArticles
