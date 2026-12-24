import type {ParkingRequirementRuleRow} from '@archi/types'
import {Descriptions, Table} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {uniq} from 'lodash'
import type {FunctionComponent} from 'react'
import LawArticleLink from '@/regulation-limits/components/LawArticleLink'

interface ParkingRequirementRulesTableProps {
  rules: ParkingRequirementRuleRow[]
}

const toFilters = (values: string[]) =>
  uniq(values).map((value) => ({text: value, value}))

const ParkingRequirementRulesTable: FunctionComponent<
  ParkingRequirementRulesTableProps
> = ({rules}) => {
  const columns: ColumnsType<ParkingRequirementRuleRow> = [
    {
      title: '지역',
      dataIndex: 'jurisdiction',
      width: 140,
      filters: toFilters(rules.map(({jurisdiction}) => jurisdiction)),
      filterSearch: true,
      onFilter: (value, rule) => rule.jurisdiction === value,
    },
    {
      title: '구역',
      dataIndex: 'region',
      width: 90,
      filters: toFilters(rules.map(({region}) => region)),
      onFilter: (value, rule) => rule.region === value,
    },
    {
      title: '용도',
      dataIndex: 'uses',
      width: 200,
      filters: toFilters(rules.flatMap(({uses}) => uses)),
      filterSearch: true,
      onFilter: (value, rule) => rule.uses.includes(String(value)),
      render: (uses: string[]) => uses.join(', '),
    },
    {
      title: '설치기준',
      dataIndex: 'criteriaText',
      width: 280,
      // 세대별 기준처럼 긴 원문은 세 줄만 보이고, 전문은 행을 펼쳐서 본다.
      render: (text: string) => (
        <div className='line-clamp-3 whitespace-pre-line'>{text}</div>
      ),
    },
    {
      title: '근거',
      key: 'sourceArticle',
      width: 210,
      render: (_, rule) => (
        <LawArticleLink
          title={rule.sourceTitle}
          article={rule.sourceArticle}
          isOrdinance={rule.authorityLevel === '조례'}
          promulgationNo={rule.promulgationNo}
          fallbackUrl={rule.sourceUrl}
        />
      ),
    },
    {
      title: '시행일',
      dataIndex: 'effectiveFrom',
      width: 105,
      sorter: (a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom),
      render: (effectiveFrom: string, {effectiveTo}) =>
        effectiveTo === null
          ? effectiveFrom
          : `${effectiveFrom} ~ ${effectiveTo}`,
    },
    {
      title: '검증 상태',
      dataIndex: 'verificationStatus',
      width: 100,
      filters: toFilters(
        rules.map(({verificationStatus}) => verificationStatus),
      ),
      onFilter: (value, rule) => rule.verificationStatus === value,
    },
  ]

  return (
    <Table
      rowKey='id'
      size='small'
      columns={columns}
      dataSource={rules}
      scroll={{x: 1080}}
      tableLayout='fixed'
      bordered
      expandable={{
        expandedRowRender: ({facilityText, criteriaText, excludedUses}) => (
          <Descriptions
            size='small'
            column={1}
            items={[
              {key: 'facility', label: '시설물 원문', children: facilityText},
              {
                key: 'criteria',
                label: '설치기준 원문',
                children: (
                  <div className='whitespace-pre-line'>{criteriaText}</div>
                ),
              },
              {
                key: 'excluded',
                label: '제외 용도',
                children: excludedUses.join(', ') || '-',
              },
            ]}
          />
        ),
      }}
      pagination={{
        defaultPageSize: 50,
        showSizeChanger: true,
        pageSizeOptions: [20, 50, 100, 200],
        showTotal: (total, [from, to]) =>
          `기준 ${total.toLocaleString()}건 중 ${from}~${to}`,
      }}
    />
  )
}

export default ParkingRequirementRulesTable
