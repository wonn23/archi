import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitProviso,
  RegulationLimitRuleRow,
} from '@archi/types'
import {Table} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {uniq} from 'lodash'
import type {FunctionComponent} from 'react'
import ArticleText from '@/regulation-limits/components/ArticleText'
import {stripOuterParentheses} from '@/regulation-limits/conditionNote'
import {provisoText} from '@/regulation-limits/provisoText'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'
import {compareArticles} from '@/regulation-limits/articleOrder'

interface RegulationLimitRulesTableProps {
  rules: RegulationLimitRuleRow[]
}

// DB 저장값이 한글이라 그대로 보여 준다. 필터 목록만 둔다.
const METRICS: RegulationLimitMetric[] = ['건폐율', '용적률']
const AUTHORITIES: RegulationAuthorityLevel[] = ['시행령', '조례']

const toFilters = (values: string[]) =>
  uniq(values).map((value) => ({text: value, value}))

const RegulationLimitRulesTable: FunctionComponent<
  RegulationLimitRulesTableProps
> = ({rules}) => {
  const columns: ColumnsType<RegulationLimitRuleRow> = [
    {
      title: '지자체',
      dataIndex: 'jurisdiction',
      width: 160,
      filters: toFilters(rules.map((rule) => rule.jurisdiction)),
      filterSearch: true,
      onFilter: (value, rule) => rule.jurisdiction === value,
    },
    {
      title: '항목',
      dataIndex: 'metric',
      width: 90,
      filters: METRICS.map((value) => ({text: value, value})),
      onFilter: (value, rule) => rule.metric === value,
    },
    {
      title: '용도지역',
      dataIndex: 'zoningDistrict',
      width: 160,
      filters: toFilters(rules.map((rule) => rule.zoningDistrict)),
      filterSearch: true,
      onFilter: (value, rule) => rule.zoningDistrict === value,
    },
    {
      title: '구분',
      dataIndex: 'authorityLevel',
      width: 80,
      filters: AUTHORITIES.map((value) => ({text: value, value})),
      onFilter: (value, rule) => rule.authorityLevel === value,
    },
    {
      title: '상한(%)',
      dataIndex: 'maxPercent',
      width: 90,
      align: 'right',
    },
    {
      title: '하한(%)',
      dataIndex: 'minPercent',
      width: 90,
      align: 'right',
      render: (minPercent: string | null) => minPercent ?? '-',
    },
    {
      title: '적용 조건',
      dataIndex: 'conditionNote',
      width: 200,
      render: (note: string | null) =>
        note === null ? '-' : stripOuterParentheses(note),
    },
    {
      title: '단서 안내',
      dataIndex: 'provisos',
      width: 240,
      render: (provisos: RegulationLimitProviso[]) =>
        provisos.length === 0
          ? '-'
          : provisos.map((proviso) => (
              <div key={proviso.condition}>{provisoText(proviso)}</div>
            )),
    },
    {
      title: '근거',
      key: 'sourceArticle',
      width: 240,
      sorter: (a, b) => compareArticles(a.sourceArticle, b.sourceArticle),
      render: (_, rule) => (
        <LawArticleLink
          title={rule.sourceTitle}
          article={rule.sourceArticle}
          isOrdinance={rule.authorityLevel === '조례'}
          hideTitle
          fallbackUrl={rule.sourceUrl}
        />
      ),
    },
  ]

  return (
    <Table
      rowKey='id'
      size='small'
      columns={columns}
      dataSource={rules}
      scroll={{x: 'max-content'}}
      bordered
      expandable={{
        expandedRowRender: (rule) => <ArticleText text={rule.sourceText} />,
      }}
      pagination={{
        defaultPageSize: 50,
        showSizeChanger: true,
        pageSizeOptions: [20, 50, 100, 200],
        showTotal: (total) => `규칙 ${total.toLocaleString()}건`,
      }}
    />
  )
}

export default RegulationLimitRulesTable
