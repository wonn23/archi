import {RightOutlined} from '@ant-design/icons'
import type {RuleSetSummary} from '@archi/types'
import {Empty, Table} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {Link} from 'react-router'
import {ruleSetDetailPath} from '@/admin/adminRoutes'
import {useMobile} from '@/components/useMobile'

import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import {progressText} from '@/rule-sets/individualReview'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import RuleSetStatusChip from './RuleSetStatusChip'

interface RuleSetsTableProps {
  ruleSets: RuleSetSummary[]
  page: number
  pageSize: number
  onPageChange: (page: number, size: number) => void
  onOpen: (id: string) => void
}

const progress = (row: RuleSetSummary) =>
  row.reviewCounts && row.status !== '미수집' ? (
    <span>{progressText(row)}</span>
  ) : (
    <>
      <span>
        종전 묶음 <RuleSetStatusChip status={row.status} />
      </span>
      {checked(row)}
    </>
  )
const checked = ({checkedBy, checkedAt}: RuleSetSummary) =>
  checkedAt ? (
    <span className='secondary caption'>
      {checkedBy} · {toSeoulDateTime(checkedAt)}
    </span>
  ) : null

const count = (value: number) => `${value.toLocaleString('ko-KR')}건`

const RuleSetsTable = ({
  ruleSets,
  page,
  pageSize,
  onPageChange,
  onOpen,
}: RuleSetsTableProps) => {
  const mobile = useMobile()
  const action = ({id, type, jurisdiction}: RuleSetSummary) => (
    <Link
      id={`review-link-${id}`}
      className='accent inline-flex min-h-11 items-center gap-1'
      to={ruleSetDetailPath(id)}
      state={{fromRuleList: true}}
      onClick={() => onOpen(id)}
      aria-label={`${jurisdiction} ${ruleSetLabel(type)} 원문 대조`}
    >
      원문 대조
      <RightOutlined aria-hidden='true' />
    </Link>
  )
  const wide: ColumnsType<RuleSetSummary> = [
    {
      title: '지자체',
      dataIndex: 'jurisdiction',
      width: 180,
      render: (value: string) => <span className='strong'>{value}</span>,
    },
    {
      title: '규칙 종류',
      dataIndex: 'type',
      width: 124,
      render: (value: string) => ruleSetLabel(value),
    },
    {
      title: '근거',
      dataIndex: 'sourceTitles',
      render: (titles: string[]) => titles.join(', '),
    },
    {
      title: '규칙',
      dataIndex: 'ruleCount',
      width: 76,
      align: 'right',
      render: count,
    },
    {
      title: '확인 상태',
      dataIndex: 'status',
      width: 168,
      render: (_, row) => (
        <div className='flex flex-col items-start gap-1'>{progress(row)}</div>
      ),
    },
    {
      title: '상세',
      key: 'detail',
      width: 104,
      align: 'center',
      render: (_, row) => action(row),
    },
  ]
  const compact: ColumnsType<RuleSetSummary> = [
    {
      title: '규칙 묶음',
      key: 'rule-set',
      render: (_, row) => {
        const {jurisdiction, type, ruleCount, sourceTitles} = row
        return (
          <div className='flex flex-col items-start gap-1'>
            <span className='strong'>{jurisdiction}</span>
            <span>
              {ruleSetLabel(type)} {count(ruleCount)}
            </span>
            <span className='secondary caption'>{sourceTitles.join(', ')}</span>
            {progress(row)}
          </div>
        )
      },
    },
    {
      title: '상세',
      key: 'detail',
      width: 104,
      align: 'center',
      render: (_, row) => action(row),
    },
  ]
  return (
    <Table<RuleSetSummary>
      rowKey='id'
      size='small'
      tableLayout='fixed'
      classNames={{
        header: {cell: 'rule-heading'},
        body: {cell: 'rule-cell'},
      }}
      columns={mobile ? compact : wide}
      dataSource={ruleSets}
      scroll={mobile ? undefined : {x: 820}}
      locale={{
        emptyText: (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description='선택한 조건에 맞는 규칙 묶음이 없습니다.'
          />
        ),
      }}
      pagination={{
        current: page,
        onChange: onPageChange,
        pageSize,
        showSizeChanger: {'aria-label': '페이지당 규칙 묶음 수'},
        pageSizeOptions: [20, 50, 100, 200],
        simple: mobile ? {readOnly: true} : false,
        showLessItems: true,
        hideOnSinglePage: ruleSets.length <= 20,
        placement: [mobile ? 'bottomCenter' : 'bottomEnd'],
      }}
    />
  )
}

export default RuleSetsTable
