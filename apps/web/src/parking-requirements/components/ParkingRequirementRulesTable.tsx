import {ExclamationCircleOutlined} from '@ant-design/icons'
import type {ParkingRequirementRuleRow} from '@archi/types'
import type {ColumnsType, ColumnType} from 'antd/es/table'
import {VerificationChip} from '@/regulation-limits/components/OrdinanceDrawer'
import OrdinanceTable from '@/regulation-limits/components/OrdinanceTable'
import ParkingRequirementRuleDrawer from './ParkingRequirementRuleDrawer'

interface ParkingRequirementRulesTableProps {
  rules: ParkingRequirementRuleRow[]
  selectedUses?: string[]
  page: number
  onPageChange: (page: number) => void
}

const byDate = (
  {effectiveFrom: a}: ParkingRequirementRuleRow,
  {effectiveFrom: b}: ParkingRequirementRuleRow,
) => a.localeCompare(b)

const place = ({
  jurisdiction,
  region,
  authorityLevel,
  effectiveFrom,
  effectiveTo,
}: ParkingRequirementRuleRow) => (
  <div className='flex flex-col gap-0.5'>
    <span className='strong'>{jurisdiction}</span>
    <span className='secondary caption'>
      {authorityLevel} · {region === '전체' ? '전체 구역' : region}
    </span>
    <span className='secondary caption'>{effectiveFrom} 시행</span>
    {effectiveTo && (
      <span className='secondary caption'>{effectiveTo} 종료</span>
    )}
  </div>
)

const buildingUses = (
  {uses, excludedUses}: ParkingRequirementRuleRow,
  selectedUses: string[],
) => {
  // 목록을 두 줄로 줄여도 필터에 일치한 용도는 앞에서 읽을 수 있게 한다.
  const matches = uses.filter((use) => selectedUses.includes(use))
  const rest = uses.length - matches.length
  return (
    <div className='flex min-w-0 flex-col items-start gap-1'>
      <span className='line-clamp-2'>
        {matches.length ? matches.join(', ') : uses.join(', ') || '—'}
        {matches.length > 0 && rest > 0 && (
          <span className='secondary caption'> 외 {rest}개</span>
        )}
      </span>
      {excludedUses.length > 0 && (
        <span
          className='review-chip inline-flex items-center gap-1 px-2 py-0.5'
          data-tone='warning'
        >
          <ExclamationCircleOutlined aria-hidden='true' />
          제외 용도 {excludedUses.length}개
        </span>
      )}
    </div>
  )
}

const criteria = ({criteriaText}: ParkingRequirementRuleRow) => (
  <div className='line-clamp-3 whitespace-pre-line'>{criteriaText || '—'}</div>
)

const ParkingRequirementRulesTable = ({
  rules,
  selectedUses = [],
  page,
  onPageChange,
}: ParkingRequirementRulesTableProps) => {
  const columns: ColumnsType<ParkingRequirementRuleRow> = [
    {
      title: '지자체 · 시행일',
      dataIndex: 'effectiveFrom',
      width: 164,
      sorter: byDate,
      render: (_, rule) => place(rule),
    },
    {
      title: '건축물 용도',
      dataIndex: 'uses',
      width: 156,
      render: (_, rule) => buildingUses(rule, selectedUses),
    },
    {
      title: '설치기준',
      dataIndex: 'criteriaText',
      render: (_, rule) => criteria(rule),
    },
    {
      title: '검증 상태',
      dataIndex: 'verificationStatus',
      width: 104,
      render: (_, {verificationStatus}) => (
        <VerificationChip status={verificationStatus} />
      ),
    },
  ]

  const summary: ColumnType<ParkingRequirementRuleRow> = {
    title: '지자체 · 시행일',
    dataIndex: 'effectiveFrom',
    sorter: byDate,
    render: (_, rule) => {
      const {verificationStatus} = rule
      return (
        <div className='flex flex-col items-start gap-1.5'>
          {place(rule)}
          {buildingUses(rule, selectedUses)}
          {criteria(rule)}
          <VerificationChip status={verificationStatus} />
        </div>
      )
    },
  }

  return (
    <OrdinanceTable
      rows={rules}
      itemName='기준'
      columns={columns}
      summary={summary}
      page={page}
      onPageChange={onPageChange}
      renderDrawer={({selected, open, onClose}) => (
        <ParkingRequirementRuleDrawer
          rule={selected}
          open={open}
          onClose={onClose}
        />
      )}
    />
  )
}

export default ParkingRequirementRulesTable
