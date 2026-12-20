import type {
  RegulationAuthorityLevel,
  RegulationLimitMetric,
  RegulationLimitRuleRow,
} from '@archi/types'
import {Table, Typography} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {uniq} from 'lodash'
import type {FunctionComponent} from 'react'
import {compareArticles} from '@/regulation-limits/articleOrder'

interface RegulationLimitRulesTableProps {
  rules: RegulationLimitRuleRow[]
}

const METRIC: Record<RegulationLimitMetric, string> = {
  BUILDING_COVERAGE: '건폐율',
  FLOOR_AREA_RATIO: '용적률',
}

const AUTHORITY: Record<RegulationAuthorityLevel, string> = {
  DECREE: '시행령',
  ORDINANCE: '조례',
}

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
      render: (metric: RegulationLimitMetric) => METRIC[metric],
      filters: Object.entries(METRIC).map(([value, text]) => ({text, value})),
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
      render: (level: RegulationAuthorityLevel) => AUTHORITY[level],
      filters: Object.entries(AUTHORITY).map(([value, text]) => ({
        text,
        value,
      })),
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
      render: (note: string | null) => note ?? '-',
    },
    {
      title: '근거',
      key: 'sourceArticle',
      width: 240,
      sorter: (a, b) => compareArticles(a.sourceArticle, b.sourceArticle),
      render: (_, rule) => (
        <div>
          <Typography.Link
            href={rule.sourceUrl}
            target='_blank'
            rel='noreferrer'
          >
            {rule.sourceArticle}
          </Typography.Link>
          <div className='text-xs text-gray-500'>{rule.sourceTitle}</div>
        </div>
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
        expandedRowRender: (rule) => (
          <div className='whitespace-pre-wrap text-sm text-gray-700'>
            {rule.sourceText}
          </div>
        ),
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
