import {RightOutlined} from '@ant-design/icons'
import {uniq, sumBy} from 'lodash'
import type {SourceGroup} from '@/rule-sets/sourceGroups'
import {Empty, Table} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {Link} from 'react-router'
import {ruleSetDetailPath, sourceReviewPath} from '@/admin/adminRoutes'
import {useMobile} from '@/components/useMobile'

import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import RuleSetStatusChip from './RuleSetStatusChip'

interface RuleSetsTableProps {
  groups: SourceGroup[]
  page: number
  pageSize: number
  onPageChange: (page: number, size: number) => void
  onOpen: (id: string) => void
}

const progress = ({parts}: SourceGroup) => {
  const individual = parts.every(
    (item) => item.reviewCounts && item.status !== '미수집',
  )
  if (individual) {
    const total = sumBy(
      parts,
      (item) => item.ruleCount - (item.reviewCounts?.폐기 ?? 0),
    )
    const checked = sumBy(parts, (item) => item.reviewCounts?.확인 ?? 0)
    if (!total) return '검토 대상 없음'
    return (
      <span>
        확인 {checked}/{total}건 · 미결 {total - checked}건
      </span>
    )
  }
  return parts.map(({id, checkedAt, checkedBy, status, type}) => (
    <div key={id}>
      {parts.length > 1 && ruleSetLabel(type) + ' '}
      <RuleSetStatusChip status={status} />
      {checkedAt && (
        <span className='secondary caption'>
          {' '}
          {checkedBy} · {toSeoulDateTime(checkedAt)}
        </span>
      )}
    </div>
  ))
}

const kinds = ({parts}: SourceGroup) =>
  uniq(parts.map((item) => ruleSetLabel(item.type))).join(', ')
const count = ({parts}: SourceGroup) =>
  sumBy(parts, 'ruleCount').toLocaleString('ko-KR') + '건'

const RuleSetsTable = ({
  groups,
  page,
  pageSize,
  onPageChange,
  onOpen,
}: RuleSetsTableProps) => {
  const mobile = useMobile()
  const action = ({parts, title, unresolved}: SourceGroup) => {
    const [{id}] = parts
    const path = ruleSetDetailPath(id)
    const to = unresolved ? path : sourceReviewPath(id, title)
    const anchor = encodeURIComponent(to)
    return (
      <Link
        id={'review-link-' + anchor}
        className='accent strong inline-flex min-h-11 items-center gap-1'
        to={to}
        state={{fromRuleList: true}}
        onClick={() => onOpen(anchor)}
      >
        {title}
        <RightOutlined aria-hidden='true' />
      </Link>
    )
  }
  const wide: ColumnsType<SourceGroup> = [
    {title: '조례·법령명', key: 'title', render: (_, group) => action(group)},
    {title: '지자체', dataIndex: 'jurisdiction', width: 146},
    {
      title: '관련 규칙',
      key: 'types',
      width: 200,
      render: (_, group) => kinds(group),
    },
    {
      title: '규칙 수',
      key: 'count',
      width: 84,
      align: 'right',
      render: (_, group) => count(group),
    },
    {
      title: '확인 현황',
      key: 'progress',
      width: 190,
      render: (_, group) => progress(group),
    },
  ]
  const compact: ColumnsType<SourceGroup> = [
    {
      title: '조례·법령명',
      key: 'source',
      render: (_, group) => (
        <div className='flex flex-col items-start gap-1'>
          {action(group)}
          <span className='secondary'>
            {group.jurisdiction} · {count(group)}
          </span>
          <span>{kinds(group)}</span>
          {progress(group)}
        </div>
      ),
    },
  ]
  return (
    <Table<SourceGroup>
      rowKey='key'
      size='small'
      tableLayout='fixed'
      classNames={{
        header: {cell: 'rule-heading'},
        body: {cell: 'rule-cell'},
      }}
      columns={mobile ? compact : wide}
      dataSource={groups}
      scroll={mobile ? undefined : {x: 820}}
      locale={{
        emptyText: (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description='선택한 조건에 맞는 조례·법령이 없습니다.'
          />
        ),
      }}
      pagination={{
        current: page,
        onChange: onPageChange,
        pageSize,
        showSizeChanger: {'aria-label': '페이지당 조례·법령 수'},
        pageSizeOptions: [20, 50, 100, 200],
        simple: mobile ? {readOnly: true} : false,
        showLessItems: true,
        hideOnSinglePage: groups.length <= 20,
        placement: [mobile ? 'bottomCenter' : 'bottomEnd'],
      }}
    />
  )
}

export default RuleSetsTable
