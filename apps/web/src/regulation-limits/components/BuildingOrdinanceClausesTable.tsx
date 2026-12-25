import {ExclamationCircleOutlined} from '@ant-design/icons'
import type {BuildingOrdinanceClauseRow} from '@archi/types'
import type {ColumnsType, ColumnType} from 'antd/es/table'
import {clauseLabel} from '@/regulation-limits/clauseFilters'
import BuildingOrdinanceClauseDrawer from './BuildingOrdinanceClauseDrawer'
import {VerificationChip} from './OrdinanceDrawer'
import OrdinanceTable from './OrdinanceTable'

interface BuildingOrdinanceClausesTableProps {
  clauses: BuildingOrdinanceClauseRow[]
  page: number
  onPageChange: (page: number) => void
}

const byDate = (
  {effectiveFrom: a}: BuildingOrdinanceClauseRow,
  {effectiveFrom: b}: BuildingOrdinanceClauseRow,
) => a.localeCompare(b)

const status = ({
  verificationStatus,
  citesRepealedProvision,
}: BuildingOrdinanceClauseRow) => (
  <div className='flex flex-wrap items-center gap-1'>
    <VerificationChip status={verificationStatus} />
    {citesRepealedProvision && (
      <span
        className='review-chip inline-flex items-center gap-1 px-2 py-0.5'
        data-tone='warning'
      >
        <ExclamationCircleOutlined aria-hidden='true' />
        삭제 조문 인용
      </span>
    )}
  </div>
)

const columns: ColumnsType<BuildingOrdinanceClauseRow> = [
  {
    title: '지자체',
    dataIndex: 'jurisdiction',
    render: (_, {jurisdiction, ordinanceTitle}) => (
      <div className='flex flex-col gap-0.5'>
        <span className='strong'>{jurisdiction}</span>
        <span className='secondary caption'>{ordinanceTitle}</span>
      </div>
    ),
  },
  {
    title: '제한 항목',
    dataIndex: 'metric',
    width: 149,
    render: (_, {metric, kind}) => (
      <div className='flex flex-col gap-0.5'>
        <span className='strong'>{clauseLabel(metric)}</span>
        <span className='secondary caption'>{clauseLabel(kind)}</span>
      </div>
    ),
  },
  {title: '의무', dataIndex: 'obligation', width: 58},
  {title: '시행일', dataIndex: 'effectiveFrom', width: 112, sorter: byDate},
  {
    title: '검증 상태',
    dataIndex: 'verificationStatus',
    width: 132,
    render: (_, row) => status(row),
  },
]

const summary: ColumnType<BuildingOrdinanceClauseRow> = {
  title: '지자체 · 시행일',
  dataIndex: 'effectiveFrom',
  sorter: byDate,
  render: (_, row) => {
    const {
      jurisdiction,
      ordinanceTitle,
      metric,
      kind,
      obligation,
      effectiveFrom,
    } = row
    return (
      <div className='flex flex-col items-start gap-1'>
        <span className='strong'>{jurisdiction}</span>
        <span className='secondary caption'>{ordinanceTitle}</span>
        <span className='secondary caption'>{effectiveFrom} 시행</span>
        <span>{clauseLabel(metric)}</span>
        <span className='secondary caption'>
          {clauseLabel(kind)} · {obligation}
        </span>
        {status(row)}
      </div>
    )
  },
}

const BuildingOrdinanceClausesTable = ({
  clauses,
  page,
  onPageChange,
}: BuildingOrdinanceClausesTableProps) => (
  <OrdinanceTable
    rows={clauses}
    itemName='조문'
    columns={columns}
    summary={summary}
    page={page}
    onPageChange={onPageChange}
    renderDrawer={({selected, open, onClose}) => (
      <BuildingOrdinanceClauseDrawer
        clause={selected}
        open={open}
        onClose={onClose}
      />
    )}
  />
)

export default BuildingOrdinanceClausesTable
