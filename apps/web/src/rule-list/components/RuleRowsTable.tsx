import RuleSetStatusChip from '@/rule-sets/components/RuleSetStatusChip'
import type {RuleRow} from '@archi/types'
import type {ColumnsType, ColumnType} from 'antd/es/table'
import {VerificationChip} from '@/regulation-limits/components/OrdinanceDrawer'
import OrdinanceTable from '@/regulation-limits/components/OrdinanceTable'
import {targetLines} from '@/rule-list/targetLines'
import {RevisionChip} from './RuleRowContent'
import RuleRowEvidence from './RuleRowEvidence'

interface RuleRowsTableProps {
  rows: RuleRow[]
  place: 'jurisdiction' | 'zones'
  page: number
  onPageChange: (page: number) => void
}

const byDate = (
  {effectiveFrom: a}: RuleRow,
  {effectiveFrom: b}: RuleRow,
): number => a.localeCompare(b)

const target = (row: RuleRow, hidden: string) => (
  <div className='flex min-w-0 flex-col gap-0.5'>
    {targetLines(row)
      .filter(({label}) => label !== hidden)
      .map(({label, text}, index) => (
        <span
          key={label}
          className={`line-clamp-2 ${index === 0 ? '' : 'secondary caption'}`}
        >
          {index === 0 ? text : `${label}: ${text}`}
        </span>
      ))}
  </div>
)

const standard = ({category, values}: RuleRow) => (
  <div className='flex min-w-0 flex-col gap-0.5'>
    {category !== values[0] && (
      <span className='secondary caption'>{category}</span>
    )}
    <span className='strong'>{values[0]}</span>
    {values.length > 1 && (
      <span className='secondary caption line-clamp-2'>
        {values.slice(1).join(' · ')}
      </span>
    )}
  </div>
)

const status = ({verificationStatus, revisionNote, review}: RuleRow) => (
  <div className='flex flex-wrap items-center gap-1'>
    {review ? (
      <RuleSetStatusChip status={review.status} />
    ) : (
      <VerificationChip status={verificationStatus} />
    )}
    {revisionNote !== null && <RevisionChip />}
  </div>
)

const RuleRowsTable = ({
  rows,
  place,
  page,
  onPageChange,
}: RuleRowsTableProps) => {
  const isNational = place === 'zones'
  const title = isNational ? '용도지역 · 시행일' : '지자체 · 시행일'
  const hidden = isNational ? '용도지역' : ''
  const where = (row: RuleRow) => {
    const {jurisdiction, zones, authorityLevel, effectiveFrom} = row
    return (
      <div className='flex flex-col gap-0.5'>
        <span className='strong'>
          {isNational ? zones.join(', ') : jurisdiction}
        </span>
        <span className='secondary caption'>
          {authorityLevel} · {effectiveFrom} 시행
        </span>
      </div>
    )
  }
  const columns: ColumnsType<RuleRow> = [
    {
      title,
      dataIndex: 'effectiveFrom',
      width: 188,
      sorter: byDate,
      render: (_, row) => where(row),
    },
    {
      title: '적용 대상',
      key: 'target',
      render: (_, row) => target(row, hidden),
    },
    {
      title: '기준',
      key: 'values',
      width: 190,
      render: (_, row) => standard(row),
    },
    {
      title: '검증 상태',
      dataIndex: 'verificationStatus',
      width: 104,
      render: (_, row) => status(row),
    },
  ]
  const summary: ColumnType<RuleRow> = {
    title,
    dataIndex: 'effectiveFrom',
    sorter: byDate,
    render: (_, row) => (
      <div className='flex flex-col items-start gap-1.5'>
        {where(row)}
        {target(row, hidden)}
        {standard(row)}
        {status(row)}
      </div>
    ),
  }
  return (
    <OrdinanceTable
      rows={rows}
      itemName='기준'
      columns={columns}
      summary={summary}
      page={page}
      onPageChange={onPageChange}
      renderEvidence={(row) => <RuleRowEvidence row={row} />}
    />
  )
}

export default RuleRowsTable
