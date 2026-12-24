import type {ReactNode} from 'react'
import {Link} from 'react-router'
import MainNav from './MainNav'

interface PageLayoutProps {
  title: string
  children: ReactNode
  compact?: boolean
}

const PageLayout = ({title, children, compact}: PageLayoutProps) => {
  const width = compact ? 'max-w-6xl' : 'max-w-7xl'
  return (
    <div className='page-shell min-h-screen'>
      <a href='#main-content' className='skip-link'>
        본문으로 건너뛰기
      </a>
      <header className='page-header'>
        <div
          className={`mx-auto flex items-center gap-3 px-3 py-3 sm:px-6 sm:py-4 ${width}`}
        >
          <Link
            to='/'
            className='brand flex shrink-0 items-center gap-2'
            aria-label='ARCHI 홈'
          >
            <img src='/favicon.png' alt='' className='h-8 w-8 sm:h-9 sm:w-9' />
            ARCHI
          </Link>
          <h1 className='page-title m-0'>{title}</h1>
          <MainNav />
        </div>
      </header>
      <main
        id='main-content'
        tabIndex={-1}
        className={`mx-auto flex flex-col gap-6 px-3 py-4 sm:px-6 sm:py-8 ${width}`}
      >
        {children}
      </main>
    </div>
  )
}

export default PageLayout
