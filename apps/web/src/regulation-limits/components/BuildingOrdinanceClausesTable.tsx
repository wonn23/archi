import type {
  BuildingOrdinanceClauseKind,
  BuildingOrdinanceClauseRow,
  RegulationRuleVerificationStatus,
} from '@archi/types'
import {Table, Tag} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {uniq} from 'lodash'
import type {FunctionComponent} from 'react'
import ArticleText from '@/regulation-limits/components/ArticleText'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import {splitProvision} from '@/regulation-limits/lawLink'
import {compareArticles} from '@/regulation-limits/articleOrder'

interface BuildingOrdinanceClausesTableProps {
  clauses: BuildingOrdinanceClauseRow[]
}

// DB 저장값이 한글이라 그대로 보여 준다. 필터 목록만 둔다.
const KINDS: BuildingOrdinanceClauseKind[] = [
  '한도',
  '조건부한도',
  '적용제외',
  '적용대상',
  '위임',
  '절차',
  '미구조화',
]

const STATUSES: RegulationRuleVerificationStatus[] = [
  '초안',
  '원문대조',
  '승인',
  '폐기',
]

const toOptionFilters = (values: string[]) =>
  values.map((value) => ({text: value, value}))

const toFilters = (values: string[]) =>
  uniq(values).map((value) => ({text: value, value}))

const toJson = (value: object | null) =>
  value === null ? '-' : JSON.stringify(value, null, 2)

const BuildingOrdinanceClausesTable: FunctionComponent<
  BuildingOrdinanceClausesTableProps
> = ({clauses}) => {
  const columns: ColumnsType<BuildingOrdinanceClauseRow> = [
    {
      title: '지자체',
      dataIndex: 'jurisdiction',
      width: 160,
      filters: toFilters(clauses.map((clause) => clause.jurisdiction)),
      filterSearch: true,
      onFilter: (value, clause) => clause.jurisdiction === value,
    },
    {
      title: '종류',
      dataIndex: 'kind',
      width: 100,
      filters: toOptionFilters(KINDS),
      onFilter: (value, clause) => clause.kind === value,
    },
    {
      title: '제한 항목',
      dataIndex: 'metric',
      width: 200,
      filters: toFilters(clauses.map((clause) => clause.metric)),
      filterSearch: true,
      onFilter: (value, clause) => clause.metric === value,
    },
    {
      title: '조문',
      key: 'article',
      width: 240,
      sorter: (a, b) => compareArticles(a.article, b.article),
      render: (_, clause) => (
        <LawArticleLink
          title={clause.ordinanceTitle}
          article={clause.article}
          isOrdinance
          fallbackUrl={clause.sourceUrl}
        />
      ),
    },
    {
      title: '의무',
      dataIndex: 'obligation',
      width: 80,
      render: (obligation: '필수' | '재량') =>
        obligation === '재량' ? <Tag color='orange'>재량</Tag> : '필수',
      filters: [
        {text: '필수', value: '필수'},
        {text: '재량', value: '재량'},
      ],
      onFilter: (value, clause) => clause.obligation === value,
    },
    {
      title: '시행일',
      dataIndex: 'effectiveFrom',
      width: 110,
      sorter: (a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom),
    },
    {
      title: '검증',
      dataIndex: 'verificationStatus',
      width: 100,
      filters: toOptionFilters(STATUSES),
      onFilter: (value, clause) => clause.verificationStatus === value,
    },
    {
      title: '추출',
      dataIndex: 'extractedBy',
      width: 90,
      filters: toFilters(clauses.map((clause) => clause.extractedBy)),
      onFilter: (value, clause) => clause.extractedBy === value,
    },
  ]

  return (
    <Table
      rowKey='id'
      size='small'
      columns={columns}
      dataSource={clauses}
      scroll={{x: 'max-content'}}
      bordered
      expandable={{
        expandedRowRender: (clause) => (
          <div className='space-y-3 text-sm text-gray-700'>
            <ArticleText text={clause.sourceText} />
            <div className='grid grid-cols-3 gap-3'>
              {(
                [
                  ['적용 대상', clause.scope],
                  ['조건', clause.condition],
                  ['효과', clause.effect],
                ] as const
              ).map(([title, value]) => (
                <div key={title}>
                  <div className='font-semibold'>{title}</div>
                  <pre className='whitespace-pre-wrap text-xs'>
                    {toJson(value)}
                  </pre>
                </div>
              ))}
            </div>
            <div className='text-xs text-gray-500'>
              위임:{' '}
              {clause.delegatedBy.length === 0
                ? '-'
                : clause.delegatedBy.map((provision, index) => {
                    const parts = splitProvision(provision)
                    return (
                      <span key={provision}>
                        {index > 0 && ', '}
                        {parts ? <LawArticleLink {...parts} /> : provision}
                      </span>
                    )
                  })}
              {clause.note && ` · 비고: ${clause.note}`}
            </div>
          </div>
        ),
      }}
      pagination={{
        defaultPageSize: 50,
        showSizeChanger: true,
        pageSizeOptions: [20, 50, 100, 200],
        showTotal: (total) => `조문 ${total.toLocaleString()}건`,
      }}
    />
  )
}

export default BuildingOrdinanceClausesTable
