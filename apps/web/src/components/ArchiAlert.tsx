import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
} from '@ant-design/icons'
import {Alert, type AlertProps} from 'antd'
import clsx from 'clsx'
import type {ReactElement} from 'react'
import {spaceProvisions} from '@/regulation-limits/lawLink'

interface ArchiAlertProps {
  type: NonNullable<AlertProps['type']>
  title: string
  description?: string | string[] | ReactElement
  action?: AlertProps['action']
  className?: string
}

const variants = {
  info: {Icon: FileTextOutlined, role: 'note'},
  warning: {Icon: ExclamationCircleOutlined, role: 'note'},
  error: {Icon: CloseCircleOutlined, role: 'alert'},
  success: {Icon: CheckCircleOutlined, role: 'status'},
}

// 좁은 카드에서도 시행일, 공포번호, 함께 인용한 조문 번호가 중간에서 갈라지지 않게 한다.
const alertText = (text: string) =>
  spaceProvisions(text)
    .split(/(\d{4}-\d{2}-\d{2}|공포 \d+|제\d+조(?:·제\d+조)?)/)
    .map((part, index) =>
      index % 2 ? (
        <span key={index} className='inline-block'>
          {part}
        </span>
      ) : (
        part
      ),
    )

const alertDescription = (description: ArchiAlertProps['description']) => {
  if (typeof description === 'string') return alertText(description)
  if (!Array.isArray(description)) return description
  return (
    <div className='flex flex-col gap-2'>
      {description.map((text) => (
        <p key={text} className='m-0 whitespace-pre-wrap'>
          {alertText(text)}
        </p>
      ))}
    </div>
  )
}

/** 아이콘은 제목에만 붙여 긴 설명과 동작이 카드 전체 폭을 쓰게 한다. */
const ArchiAlert = ({
  type,
  title,
  description,
  action,
  className,
}: ArchiAlertProps) => {
  const {Icon, role} = variants[type]
  return (
    <div className={clsx('alert-container min-w-0', className)}>
      <Alert
        type={type}
        role={role}
        classNames={{
          root: `archi-alert archi-alert-${type}`,
          title: 'archi-alert-title',
          description: 'archi-alert-description',
          actions: 'archi-alert-actions',
        }}
        title={
          <>
            <Icon className='archi-alert-icon' aria-hidden='true' />
            <span>{alertText(title)}</span>
          </>
        }
        description={alertDescription(description)}
        action={action}
      />
    </div>
  )
}

export default ArchiAlert
