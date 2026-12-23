import MainNav from '@/components/MainNav'
import {QueryState} from '@/land/components/QueryState'
import LegalChangeList from '@/legal-changes/components/LegalChangeList'
import LegalCheckStatus from '@/legal-changes/components/LegalCheckStatus'
import {useLegalChangesQuery} from '@/legal-changes/legalChanges.queries'
import {Link} from 'react-router'

/** 법령·조례 개정과 그 때문에 다시 확인할 규칙을 보는 화면. */
const LegalChangesPage = () => {
  const query = useLegalChangesQuery()

  return (
    <div className='min-h-screen bg-gray-50'>
      <header className='border-b border-gray-200 bg-white'>
        <div className='mx-auto flex max-w-7xl items-center gap-3 px-6 py-4'>
          <Link to='/' className='flex items-center gap-3'>
            <img
              src='/favicon.png'
              alt='ARCHI'
              className='h-9 w-9 rounded-lg'
            />
            <div className='text-lg font-bold leading-tight text-gray-900'>
              ARCHI
            </div>
          </Link>
          <div className='text-sm text-gray-500'>법령 개정</div>
          <MainNav />
        </div>
      </header>
      <main className='mx-auto max-w-7xl px-6 py-8'>
        <QueryState query={query}>
          {(legalChanges) => (
            <div className='flex flex-col gap-6'>
              <LegalCheckStatus
                legalChanges={legalChanges}
                now={query.dataUpdatedAt}
              />
              <LegalChangeList changes={legalChanges.changes} />
            </div>
          )}
        </QueryState>
      </main>
    </div>
  )
}

export default LegalChangesPage
