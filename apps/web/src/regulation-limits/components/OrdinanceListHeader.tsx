import {ReloadOutlined} from '@ant-design/icons'
import {Button, Checkbox} from 'antd'
import type {Ref} from 'react'

interface OrdinanceListHeaderProps {
  ref: Ref<HTMLHeadingElement>
  itemName: '규칙' | '조문' | '기준'
  count: number
  label: string
  checked: boolean
  onToggle: (checked: boolean) => void
  onReset: () => void
}

const OrdinanceListHeader = ({
  ref,
  itemName,
  count,
  label,
  checked,
  onToggle,
  onReset,
}: OrdinanceListHeaderProps) => (
  <div className='flex flex-wrap items-center justify-between gap-2 max-[481px]:flex-col max-[481px]:items-start max-[481px]:gap-1'>
    <h2
      ref={ref}
      tabIndex={-1}
      className='section-title strong m-0 scroll-mt-6'
      id='rules-title'
    >
      {itemName} 목록{' '}
      <span className='accent' aria-live='polite'>
        {count.toLocaleString('ko-KR')}건
      </span>
    </h2>
    <div className='rule-actions flex items-center gap-2 max-[481px]:w-full max-[481px]:justify-between'>
      <Checkbox
        className='items-center max-[841px]:min-h-11'
        checked={checked}
        onChange={({target}) => onToggle(target.checked)}
      >
        {label}
      </Checkbox>
      <Button
        type='text'
        className='max-[841px]:min-h-11'
        icon={<ReloadOutlined aria-hidden='true' />}
        onClick={onReset}
      >
        초기화
      </Button>
    </div>
  </div>
)

export default OrdinanceListHeader
