import {features} from '@/lib/features'
import {FolderOpenOutlined} from '@ant-design/icons'
import {Button} from 'antd'
import {NavLink} from 'react-router'
import {useReviewSession} from '@/land/reviewSession'
import NavDrawer from './NavDrawer'

const USER_LINKS = [
  {to: '/land-review', label: '대지 검토'},
  ...(features.legalSearch ? [{to: '/legal-search', label: '법규 검색'}] : []),
]

const MainNav = ({mobile}: {mobile: boolean}) => {
  const hasSite = useReviewSession(({address}) => !!address)
  const menu = (close?: () => void) => (
    <>
      <nav
        aria-label='주 메뉴'
        className={mobile ? 'flex flex-col gap-2' : 'flex gap-8 self-stretch'}
      >
        {USER_LINKS.map(({to, label}) => (
          <NavLink
            key={to}
            to={to === '/land-review' && !hasSite ? '/' : to}
            end
            className='nav-link flex min-h-11 items-center gap-2 px-1'
            onClick={close}
          >
            {label}
          </NavLink>
        ))}
      </nav>
      {features.projects && (
        <Button
          className='justify-self-end'
          icon={<FolderOpenOutlined />}
          disabled
          title='준비 중'
          aria-label='내 프로젝트 (준비 중)'
        >
          내 프로젝트
        </Button>
      )}
    </>
  )

  return mobile ? (
    <NavDrawer title='주 메뉴'>
      {(close) => <div className='flex flex-col gap-4'>{menu(close)}</div>}
    </NavDrawer>
  ) : (
    menu()
  )
}

export default MainNav
