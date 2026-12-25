import {MenuOutlined} from '@ant-design/icons'
import {Button, Drawer} from 'antd'
import {type ReactNode, useState} from 'react'

interface NavDrawerProps {
  title: string
  placement?: 'left' | 'right'
  children: (close: () => void) => ReactNode
}

const NavDrawer = ({title, placement = 'right', children}: NavDrawerProps) => {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button
        aria-label={`${title} 열기`}
        aria-expanded={open}
        aria-haspopup='dialog'
        className='size-11'
        icon={<MenuOutlined aria-hidden='true' />}
        onClick={() => setOpen(true)}
      />
      <Drawer
        title={title}
        placement={placement}
        size='min(320px, 90vw)'
        open={open}
        onClose={close}
        classNames={{section: 'nav-drawer'}}
      >
        {children(close)}
      </Drawer>
    </>
  )
}

export default NavDrawer
