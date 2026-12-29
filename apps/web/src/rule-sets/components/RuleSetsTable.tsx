import {RightOutlined} from '@ant-design/icons'
import type {RuleSetSummary} from '@archi/types'
import {Button, Empty, Table} from 'antd'
import type {ColumnsType} from 'antd/es/table'
import {useRef, useState} from 'react'
import {useMobile} from '@/components/useMobile'
import {QueryState} from '@/land/components/QueryState'
import {toSeoulDateTime} from '@/legal-changes/legalCheckStatus'
import OrdinanceDrawer from '@/regulation-limits/components/OrdinanceDrawer'
import {ruleSetLabel} from '@/rule-sets/ruleSetFilters'
import {useRuleSetQuery} from '@/rule-sets/ruleSets.queries'
import RuleSetReview from './RuleSetReview'
import RuleSetStatusChip from './RuleSetStatusChip'

interface RuleSetsTableProps {
  ruleSets: RuleSetSummary[]
  page: number
  onPageChange: (page: number) => void
}

const RuleSetPanel = ({id}: {id: string}) => {
  const query = useRuleSetQuery(id)
  return (
    <QueryState query={query} title='규칙 묶음'>
      {(ruleSet) => <RuleSetReview ruleSet={ruleSet} />}
    </QueryState>
  )
}

const checked = ({checkedBy, checkedAt}: RuleSetSummary) =>
  checkedAt ? (
    <span className='secondary caption'>
      {checkedBy} · {toSeoulDateTime(checkedAt)}
    </span>
  ) : null

const count = (value: number) => `${value.toLocaleString('ko-KR')}건`

const RuleSetsTable = ({ruleSets, page, onPageChange}: RuleSetsTableProps) => {
  const mobile = useMobile()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  // 확인하면 필터에 걸려 행이 사라질 수 있어, 버튼이 없으면 포커스를 옮기지 않는다.
  const selectedButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null)
  const action = ({id, type, jurisdiction}: RuleSetSummary) => (
    <Button
      ref={selectedId === id ? selectedButton : undefined}
      type='link'
      className='px-1 max-[841px]:min-h-11'
      aria-label={`${jurisdiction} ${ruleSetLabel(type)} 원문 대조`}
      aria-haspopup='dialog'
      aria-expanded={open && selectedId === id}
      onClick={() => {
        setSelectedId(id)
        setOpen(true)
      }}
    >
      원문 대조
      <RightOutlined aria-hidden='true' />
    </Button>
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
        <div className='flex flex-col items-start gap-1'>
          <RuleSetStatusChip status={row.status} />
          {checked(row)}
        </div>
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
        const {jurisdiction, type, ruleCount, sourceTitles, status} = row
        return (
          <div className='flex flex-col items-start gap-1'>
            <span className='strong'>{jurisdiction}</span>
            <span>
              {ruleSetLabel(type)} {count(ruleCount)}
            </span>
            <span className='secondary caption'>{sourceTitles.join(', ')}</span>
            <RuleSetStatusChip status={status} />
            {checked(row)}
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
    <>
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
        rowClassName={({id}) =>
          open && id === selectedId ? 'rule-selected' : ''
        }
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
          defaultPageSize: 50,
          showSizeChanger: {'aria-label': '페이지당 규칙 묶음 수'},
          pageSizeOptions: [20, 50, 100, 200],
          simple: mobile ? {readOnly: true} : false,
          showLessItems: true,
          hideOnSinglePage: ruleSets.length <= 20,
          placement: [mobile ? 'bottomCenter' : 'bottomEnd'],
        }}
      />
      <OrdinanceDrawer
        title='규칙 확인'
        open={open && selectedId !== null}
        onClose={() => setOpen(false)}
        onAfterClose={() => selectedButton.current?.focus()}
      >
        {selectedId && <RuleSetPanel key={selectedId} id={selectedId} />}
      </OrdinanceDrawer>
    </>
  )
}

export default RuleSetsTable
