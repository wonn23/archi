import {
  AppstoreOutlined,
  ArrowLeftOutlined,
  BookOutlined,
  CalendarOutlined,
  CheckSquareOutlined,
} from '@ant-design/icons'
import {Badge} from 'antd'
import {useLayoutEffect} from 'react'
import {
  Link,
  matchPath,
  NavLink,
  Outlet,
  useLocation,
  useNavigationType,
} from 'react-router'
import NavDrawer from '@/components/NavDrawer'
import {useMobile} from '@/components/useMobile'
import {useLegalChangesQuery} from '@/legal-changes/legalChanges.queries'
import {ADMIN_HOME, ADMIN_TOOLS} from './adminRoutes'

const container =
  'mx-auto w-[94%] max-w-[1440px] [@media(max-width:460px)]:w-[92%]'
const tools = Object.values(ADMIN_TOOLS)
// 적지 않은 화면은 조례 목록이라 책 아이콘을 쓴다
const ICONS: Record<string, typeof BookOutlined> = {
  [ADMIN_TOOLS.changes.to]: CalendarOutlined,
  [ADMIN_TOOLS.ruleSets.to]: CheckSquareOutlined,
}

const UserLink = ({onClick}: {onClick?: () => void}) => (
  <Link
    className='accent strong inline-flex min-h-11 items-center gap-2'
    to='/'
    onClick={onClick}
  >
    <ArrowLeftOutlined aria-hidden='true' />
    사용자 화면
  </Link>
)

const AdminNav = ({onSelect}: {onSelect?: () => void}) => {
  const {data, isError} = useLegalChangesQuery()
  const count = isError ? 0 : data?.reviewRuleCount
  const linkClass = 'admin-link flex min-h-11 items-center gap-2.5 px-3 py-2'
  return (
    <nav aria-label='운영 메뉴' className='flex flex-col gap-1'>
      <NavLink end to={ADMIN_HOME} className={linkClass} onClick={onSelect}>
        <AppstoreOutlined aria-hidden='true' />
        운영 홈
      </NavLink>
      {tools.map(({to, label}) => {
        const changes = to === ADMIN_TOOLS.changes.to
        const Icon = ICONS[to] ?? BookOutlined
        return (
          <NavLink
            key={to}
            end={to !== ADMIN_TOOLS.ruleSets.to}
            to={to}
            className={linkClass}
            onClick={onSelect}
          >
            <Icon aria-hidden='true' />
            {label}
            {changes && !!count && (
              <span className='ml-auto'>
                <span className='sr-only'>재확인 규칙 묶음 {count}개</span>
                <span aria-hidden='true'>
                  <Badge
                    count={count}
                    color='var(--ant-color-primary)'
                    title={`재확인 규칙 묶음 ${count}개`}
                  />
                </span>
              </span>
            )}
          </NavLink>
        )
      })}
    </nav>
  )
}

const AdminHeader = ({mobile}: {mobile: boolean}) => (
  <header className='page-header'>
    <div className={`${container} flex items-center justify-between gap-3`}>
      <div className='flex flex-wrap items-center gap-x-5 gap-y-0.5 max-[461px]:flex-col max-[461px]:items-start'>
        <Link
          to={ADMIN_HOME}
          className='brand flex items-center gap-2.5'
          aria-label='ARCHI 운영 홈'
        >
          <img className='size-[34px]' src='/favicon.png' alt='' />
          ARCHI <span className='accent regular'>Admin</span>
        </Link>
        <span className='secondary admin-role max-[461px]:ml-11'>
          개발자·운영자 전용
        </span>
      </div>
      {mobile ? (
        <NavDrawer title='운영 메뉴' placement='left'>
          {(close) => (
            <>
              <AdminNav onSelect={close} />
              <div className='mt-5 px-3'>
                <UserLink onClick={close} />
              </div>
            </>
          )}
        </NavDrawer>
      ) : (
        <UserLink />
      )}
    </div>
  </header>
)

const AdminLayout = () => {
  const mobile = useMobile()
  const {pathname, hash} = useLocation()
  const navigation = useNavigationType()
  const active = tools.find(({to}) => matchPath(to, pathname))
  useLayoutEffect(() => {
    if (navigation === 'PUSH' && !hash) window.scrollTo(0, 0)
  }, [pathname, navigation, hash])

  return (
    <div className='page-shell min-h-screen'>
      <a href='#main-content' className='skip-link'>
        본문으로 건너뛰기
      </a>
      <AdminHeader mobile={mobile} />
      <div
        className={`${container} grid grid-cols-1 items-start gap-5 pt-8 pb-12 min-[841px]:grid-cols-[224px_minmax(0,1fr)]`}
      >
        {!mobile && (
          <aside className='surface p-4 [@media(min-height:480px)]:sticky top-4'>
            <div className='accent strong mx-3 mt-1 mb-3'>운영 메뉴</div>
            <AdminNav />
          </aside>
        )}
        <main
          id='main-content'
          tabIndex={-1}
          className='flex min-w-0 flex-col gap-5'
        >
          {active && (
            <h1 className='address-title strong m-0'>{active.label}</h1>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
