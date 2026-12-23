import {QueryState} from '@/land/components/QueryState'
import {useLegalChangeDetailQuery} from '@/legal-changes/legalChanges.queries'
import type {LegalChange, LegalChangeArticleText} from '@archi/types'
import {Collapse, Tag} from 'antd'
import {partition} from 'lodash'
import type {FunctionComponent} from 'react'

const KIND_COLORS = {추가: 'green', 수정: 'gold', 삭제: 'red'} as const

interface ArticleTextsProps {
  articles: LegalChangeArticleText[]
}

const ArticleTexts: FunctionComponent<ArticleTextsProps> = ({articles}) => (
  <div className='flex flex-col divide-y divide-gray-100'>
    {articles.map(({article, kind, previousText, currentText}) => (
      <div key={article} className='py-3'>
        <div className='mb-1 font-semibold'>
          {article} <Tag color={KIND_COLORS[kind]}>{kind}</Tag>
        </div>
        <div className='grid grid-cols-2 gap-4 text-sm'>
          <div>
            <div className='text-xs text-gray-500'>옛 조문</div>
            <div className='whitespace-pre-wrap'>
              {previousText ?? '없음(새로 생긴 조문)'}
            </div>
          </div>
          <div>
            <div className='text-xs text-gray-500'>새 조문</div>
            <div className='whitespace-pre-wrap'>
              {currentText ?? '없음(없어진 조문)'}
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>
)

interface LegalChangeArticlesProps {
  change: LegalChange
}

/** 바뀐 조문의 옛 글과 새 글. 규칙의 근거 조문을 먼저 보여 주고 나머지는 접어 둔다. */
const LegalChangeArticles: FunctionComponent<LegalChangeArticlesProps> = ({
  change,
}) => {
  const {id, rules} = change
  const query = useLegalChangeDetailQuery(id)
  const related = new Set(rules.flatMap(({changedArticles}) => changedArticles))
  return (
    <QueryState query={query}>
      {({articles}) => {
        if (articles.length === 0) {
          return (
            <div className='text-sm text-gray-500'>
              바뀐 조문이 없습니다. 부칙이나 서식만 바뀐 개정입니다.
            </div>
          )
        }
        const [ruleArticles, others] = partition(articles, ({article}) =>
          related.has(article),
        )
        if (ruleArticles.length === 0) return <ArticleTexts articles={others} />
        return (
          <div className='flex flex-col gap-2'>
            <ArticleTexts articles={ruleArticles} />
            {others.length > 0 && (
              <Collapse
                size='small'
                items={[
                  {
                    key: 'others',
                    label: `규칙과 관계없는 조문 ${others.length}개`,
                    children: <ArticleTexts articles={others} />,
                  },
                ]}
              />
            )}
          </div>
        )
      }}
    </QueryState>
  )
}

export default LegalChangeArticles
