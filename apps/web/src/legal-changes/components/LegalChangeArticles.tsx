import type {LegalChange, LegalChangeArticleText} from '@archi/types'
import {Collapse} from 'antd'
import {partition} from 'lodash'
import LawText from '@/land/components/LawText'
import {QueryState} from '@/land/components/QueryState'
import {useLegalChangeDetailQuery} from '@/legal-changes/legalChanges.queries'
import {formatArticle} from '@/regulation-limits/lawLink'
import ChangeChip from './ChangeChip'

const tones = {추가: 'info', 수정: 'warning', 삭제: 'error'} as const

const ArticleTexts = ({articles}: {articles: LegalChangeArticleText[]}) => (
  <div className='flex min-w-0 flex-col'>
    {articles.map(({article, kind, previousText, currentText}) => (
      <section
        key={article}
        className='separated min-w-0 py-4 first:pt-0 last:pb-0'
      >
        <h5 className='change-article-title strong m-0 mb-2 flex flex-wrap items-center gap-2'>
          {formatArticle(article)}{' '}
          <ChangeChip tone={tones[kind]}>{kind}</ChangeChip>
        </h5>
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
    ))}
  </div>
)

/** 근거와 연결된 조문부터 원문 순서대로 대조한다. */
const LegalChangeArticles = ({change}: {change: LegalChange}) => {
  const {id, rules, documentName} = change
  const query = useLegalChangeDetailQuery(id)
  const related = new Set(rules.flatMap(({changedArticles}) => changedArticles))
  return (
    <section className='min-w-0'>
      <h4 className='strong m-0 mb-3 flex flex-wrap items-center gap-2'>
        개정 전후 대조
        {query.isSuccess && query.data.articles.length > 0 && (
          <span className='secondary regular'>
            하위 조문 포함 {query.data.articles.length.toLocaleString('ko-KR')}
            개
          </span>
        )}
      </h4>
      <QueryState query={query} title={`${documentName} 개정 조문`}>
        {({articles}) => {
          if (!articles.length)
            return (
              <div className='secondary'>
                대조할 조문이 없습니다. 부칙과 서식은 공식 원문에서 확인하세요.
              </div>
            )
          const [matched, others] = partition(articles, ({article}) =>
            related.has(article),
          )
          if (!matched.length) return <ArticleTexts articles={others} />
          return (
            <div className='flex min-w-0 flex-col gap-3'>
              <ArticleTexts articles={matched} />
              {others.length > 0 && (
                <Collapse
                  ghost
                  expandIconPlacement='end'
                  classNames={{
                    header: 'review-header',
                    body: 'min-w-0 px-0 py-3',
                  }}
                  items={[
                    {
                      key: 'others',
                      label: `그 밖의 변경 조문 ${others.length}개`,
                      children: <ArticleTexts articles={others} />,
                    },
                  ]}
                />
              )}
            </div>
          )
        }}
      </QueryState>
    </section>
  )
}
export default LegalChangeArticles
