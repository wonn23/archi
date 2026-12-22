import type {
  HeightArticleTopic,
  HeightRegulationArticle,
  HeightRegulations,
} from '@archi/types'
import {Alert, Descriptions, Tag} from 'antd'
import type {FunctionComponent} from 'react'
import ArticleText from '@/regulation-limits/components/ArticleText'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'

interface HeightRegulationPanelProps {
  data: HeightRegulations
}

const TOPIC: Record<HeightArticleTopic, {label: string; color: string}> = {
  STREET_BLOCK: {label: '가로구역별 높이', color: 'blue'},
  HEIGHT_FLOOR: {label: '높이·층수', color: 'geekblue'},
  SUNLIGHT: {label: '일조 높이', color: 'gold'},
  RELAXATION: {label: '높이 완화', color: 'green'},
  SPECIAL: {label: '높이 특례', color: 'cyan'},
  RELATED: {label: '관련 조문', color: 'default'},
}

/** 조문 하나. 조 번호는 해당 조문으로 바로 가는 링크이고, 본문은 길면 접어 둔다. */
const ArticleCard: FunctionComponent<{
  article: HeightRegulationArticle
  promulgationNo?: string
}> = ({article, promulgationNo}) => {
  const {
    source,
    title,
    article: no,
    articleTitle,
    text,
    topic,
    matchedBy,
  } = article
  return (
    <div className='rounded border border-gray-200 bg-white p-3'>
      <div className='flex flex-wrap items-center gap-2'>
        <Tag color={TOPIC[topic].color} className='m-0'>
          {TOPIC[topic].label}
        </Tag>
        <LawArticleLink
          title={title}
          article={no}
          isOrdinance={source === 'ORDINANCE'}
          promulgationNo={promulgationNo}
        />
        <span className='text-gray-500'>{articleTitle}</span>
      </div>
      <div className='mb-1 mt-2'>
        <ArticleText text={text} collapsedLines={6} />
      </div>
      <div className='text-xs text-gray-400'>
        찾은 이유: {matchedBy.join(', ')}
      </div>
    </div>
  )
}

const ArticleSection: FunctionComponent<{
  title: string
  articles: HeightRegulationArticle[]
  empty: string
  promulgationNo?: string
}> = ({title, articles, empty, promulgationNo}) => (
  <section className='flex flex-col gap-2'>
    <div className='font-semibold text-gray-900'>
      {title}{' '}
      <span className='font-normal text-gray-500'>{articles.length}건</span>
    </div>
    {articles.length === 0 ? (
      <div className='text-sm text-gray-500'>{empty}</div>
    ) : (
      articles.map((article) => (
        <ArticleCard
          key={`${article.title}-${article.article}`}
          article={article}
          promulgationNo={promulgationNo}
        />
      ))
    )}
  </section>
)

/** 대지를 관할하는 건축 조례와 건축법령에서 찾은 층수·높이 조문. 적용 여부와 적합 판정은 하지 않는다. */
const HeightRegulationPanel: FunctionComponent<HeightRegulationPanelProps> = ({
  data,
}) => {
  const {address, ordinance, laws, ordinanceArticles, notes} = data
  return (
    <div className='flex flex-col gap-4'>
      <Descriptions
        size='small'
        bordered
        column={1}
        items={[
          {label: '대지위치', children: address ?? '확인 못 함'},
          {
            label: '적용 건축 조례',
            children: ordinance
              ? `${ordinance.title} (${ordinance.effectiveFrom} 시행, 공포 ${ordinance.promulgationNo})`
              : '찾지 못함',
          },
        ]}
      />
      <ArticleSection
        title={ordinance?.title ?? '건축 조례'}
        articles={ordinanceArticles}
        empty='찾은 조문이 없습니다.'
        promulgationNo={ordinance?.promulgationNo}
      />
      <ArticleSection
        title='건축법령'
        articles={laws}
        empty='건축법령 조문을 가져오지 못했습니다.'
      />
      <Alert
        type='info'
        showIcon
        message='확인할 사항'
        description={
          <ul className='m-0 list-disc pl-4'>
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        }
      />
    </div>
  )
}

export default HeightRegulationPanel
