import type {ReactNode} from 'react'
import {Link, matchPath, useLocation} from 'react-router'
import clsx from 'clsx'
import MainNav from './MainNav'
import {useMobile} from './useMobile'

interface PageLayoutProps {
  title: string
  children: ReactNode
  compact?: boolean
}

const container =
  'mx-auto w-[94%] max-w-[1190px] [@media(max-width:460px)]:w-[92%]'

const PageLayout = ({title, children, compact}: PageLayoutProps) => {
  const {pathname} = useLocation()
  const mobile = useMobile()
  const search = !!matchPath('/legal-search', pathname)
  return (
    <div className='page-shell min-h-screen'>
      <a href='#main-content' className='skip-link'>
        본문으로 건너뛰기
      </a>
      <header className='page-header'>
        <div
          className={clsx(
            container,
            'items-center gap-3',
            mobile ? 'flex justify-between' : 'grid grid-cols-[1fr_auto_1fr]',
          )}
        >
          <Link
            to='/'
            reloadDocument={pathname === '/'}
            className='brand flex shrink-0 items-center gap-2.5 justify-self-start'
            aria-label='ARCHI 홈'
          >
            <img src='/favicon.png' alt='' className='size-[34px]' />
            ARCHI
          </Link>
          <MainNav mobile={mobile} />
        </div>
      </header>
      <main
        id='main-content'
        tabIndex={-1}
        className={clsx(container, 'pt-8 pb-12')}
      >
        <div
          className={clsx(
            'flex min-w-0 flex-col gap-6',
            search &&
              'surface mx-auto max-w-[860px] p-3 min-[841px]:p-4 min-[1021px]:p-8',
          )}
        >
          <h1 className={compact ? 'sr-only' : 'address-title strong m-0'}>
            {title}
          </h1>
          {children}
        </div>
      </main>
    </div>
  )
}
export default PageLayout
