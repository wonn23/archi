import styles from './Admin.module.css'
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
import {ADMIN_HOME, ADMIN_TOOLS, RULE_TABS} from './adminRoutes'

const container =
  'mx-auto w-[94%] max-w-[1440px] [@media(max-width:460px)]:w-[92%]'
// 기존 주소를 탭별로 유지해 북마크와 업무 바로가기를 그대로 사용한다.
const useRuleTab = () => {
  const {pathname} = useLocation()
  return RULE_TABS.find(({to}) => matchPath(to, pathname))
}
const tools = [ADMIN_TOOLS.ruleSets, ADMIN_TOOLS.changes]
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
  const tab = useRuleTab()
  const {data, isError} = useLegalChangesQuery()
  const count = isError ? 0 : data?.reviewRuleCount
  const linkClass = `${styles.adminLink} flex min-h-11 items-center gap-2.5 px-3 py-2`
  return (
    <nav aria-label='운영 메뉴' className='flex flex-col gap-1'>
      <NavLink end to={ADMIN_HOME} className={linkClass} onClick={onSelect}>
        <AppstoreOutlined aria-hidden='true' />
        운영 홈
      </NavLink>
      <NavLink
        end
        to={tab?.to ?? RULE_TABS[0].to}
        className={linkClass}
        onClick={onSelect}
      >
        <BookOutlined aria-hidden='true' />
        규칙 조회
      </NavLink>
      {tools.map(({to, label}) => {
        const changes = to === ADMIN_TOOLS.changes.to
        const Icon = ICONS[to] ?? BookOutlined
        return (
          <NavLink
            key={to}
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
        <span className={`secondary ${styles.adminRole} max-[461px]:ml-11`}>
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
  const tab = useRuleTab()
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
          {tab && (
            <>
              <h1 className='address-title strong m-0'>규칙 조회</h1>
              <nav
                aria-label='규칙 종류'
                className='surface grid grid-cols-2 gap-1 p-1 min-[520px]:grid-cols-3 min-[1060px]:grid-cols-6'
              >
                {RULE_TABS.map(({to, label}) => (
                  <NavLink
                    key={to}
                    end
                    to={to}
                    aria-current='location'
                    className={`${styles.adminLink} flex min-h-11 items-center justify-center px-1 text-center`}
                  >
                    {label}
                  </NavLink>
                ))}
              </nav>
            </>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
