import {Collapse} from 'antd'
import type {ReactNode} from 'react'

const BasisPanel = ({
  label,
  forceRender,
  standalone,
  children,
}: {
  label: string
  standalone?: boolean
  forceRender?: boolean
  children: ReactNode
}) => (
  <Collapse
    ghost
    expandIconPlacement='end'
    className={standalone ? undefined : 'separated'}
    items={[
      {
        key: 'basis',
        forceRender,
        label: <span className='accent strong'>{label}</span>,
        children: <div className='grid min-w-0 gap-3'>{children}</div>,
      },
    ]}
  />
)

export default BasisPanel
