import {
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons'
import type {ReactNode} from 'react'

const icons = {
  info: InfoCircleOutlined,
  warning: ExclamationCircleOutlined,
  error: CloseCircleOutlined,
}
interface ChangeChipProps {
  tone: keyof typeof icons
  children: ReactNode
}

const ChangeChip = ({tone, children}: ChangeChipProps) => {
  const Icon = icons[tone]
  return (
    <span
      className='review-chip inline-flex items-center gap-1.5 px-2 py-0.5'
      data-tone={tone}
    >
      <Icon aria-hidden='true' />
      {children}
    </span>
  )
}
export default ChangeChip
