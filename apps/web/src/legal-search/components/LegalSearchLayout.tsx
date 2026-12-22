import MainNav from '@/components/MainNav'
import type {FunctionComponent, ReactNode} from 'react'
import {Link} from 'react-router'

/** 법규 검색 화면의 머리글과 본문 틀. */
const LegalSearchLayout: FunctionComponent<{children: ReactNode}> = ({
  children,
}) => (
  <div className='min-h-screen bg-gray-50'>
    <header className='border-b border-gray-200 bg-white'>
      <div className='mx-auto flex max-w-7xl items-center gap-3 px-6 py-4'>
        <Link to='/' className='flex items-center gap-3'>
          <img src='/favicon.png' alt='ARCHI' className='h-9 w-9 rounded-lg' />
          <div className='text-lg font-bold leading-tight text-gray-900'>
            ARCHI
          </div>
        </Link>
        <div className='text-sm text-gray-500'>법규 검색</div>
        <MainNav />
      </div>
    </header>
    <main className='mx-auto max-w-7xl px-6 py-8'>{children}</main>
  </div>
)

export default LegalSearchLayout
