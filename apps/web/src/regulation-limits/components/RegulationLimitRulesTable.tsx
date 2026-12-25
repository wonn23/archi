import {ExclamationCircleOutlined} from '@ant-design/icons'
import type {RegulationLimitRuleRow} from '@archi/types'
import type {ColumnsType, ColumnType} from 'antd/es/table'
import OrdinanceTable from './OrdinanceTable'
import RegulationLimitRuleDrawer from './RegulationLimitRuleDrawer'

interface RegulationLimitRulesTableProps {
  rules: RegulationLimitRuleRow[]
  page: number
  onPageChange: (page: number) => void
}

const conditions = ({conditionNote, provisos}: RegulationLimitRuleRow) => {
  if (!conditionNote && !provisos.length) return null
  return (
    <span
      className='review-chip inline-flex items-center gap-1 px-2 py-0.5'
      data-tone='warning'
    >
      <ExclamationCircleOutlined aria-hidden='true' />
      <span>
        {conditionNote && '조건 있음'}
        {conditionNote && provisos.length > 0 && ' · '}
        {provisos.length > 0 && `단서 ${provisos.length}건`}
      </span>
    </span>
  )
}

const region = ({
  jurisdiction,
  authorityLevel,
  effectiveFrom,
}: RegulationLimitRuleRow) => (
  <div className='flex flex-col gap-0.5'>
    <span className='strong'>{jurisdiction}</span>
    <span className='caption secondary'>
      {authorityLevel} · {effectiveFrom} 시행
    </span>
  </div>
)

const columns: ColumnsType<RegulationLimitRuleRow> = [
  {
    title: '지자체',
    dataIndex: 'jurisdiction',
    render: (_, rule) => region(rule),
  },
  {title: '용도지역', dataIndex: 'zoningDistrict', width: 150},
  {title: '항목', dataIndex: 'metric', width: 68},
  {
    title: '상한',
    dataIndex: 'maxPercent',
    width: 80,
    align: 'right',
    render: (value: string) => <span className='accent strong'>{value}%</span>,
  },
  {
    title: '하한',
    dataIndex: 'minPercent',
    width: 72,
    align: 'right',
    render: (value: string | null) => (value === null ? '—' : `${value}%`),
  },
  {
    title: '조건·단서',
    key: 'conditions',
    width: 106,
    align: 'center',
    render: (_, rule) => conditions(rule) ?? '—',
  },
]

const summary: ColumnType<RegulationLimitRuleRow> = {
  title: '지자체 · 용도지역',
  key: 'summary',
  render: (_, rule) => {
    const {zoningDistrict, metric, maxPercent, minPercent} = rule
    return (
      <div className='flex flex-col items-start gap-1'>
        {region(rule)}
        <span>{zoningDistrict}</span>
        <div className='flex flex-wrap gap-x-2'>
          <span>{metric}</span>
          <span className='accent strong'>상한 {maxPercent}%</span>
          {minPercent !== null && <span>하한 {minPercent}%</span>}
        </div>
        {conditions(rule)}
      </div>
    )
  },
}

const RegulationLimitRulesTable = ({
  rules,
  page,
  onPageChange,
}: RegulationLimitRulesTableProps) => (
  <OrdinanceTable
    rows={rules}
    itemName='규칙'
    columns={columns}
    summary={summary}
    page={page}
    onPageChange={onPageChange}
    renderDrawer={({selected, open, onClose}) => (
      <RegulationLimitRuleDrawer
        open={open}
        rule={selected}
        onClose={onClose}
      />
    )}
  />
)

export default RegulationLimitRulesTable
