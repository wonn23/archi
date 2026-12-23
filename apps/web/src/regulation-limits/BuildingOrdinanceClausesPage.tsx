import MainNav from '@/components/MainNav'
import {QueryState} from '@/land/components/QueryState'
import {useBuildingOrdinanceClausesQuery} from '@/regulation-limits/regulationLimits.queries'
import BuildingOrdinanceClausesTable from '@/regulation-limits/components/BuildingOrdinanceClausesTable'
import {Link} from 'react-router'

/** 일조·높이 조례 테이블을 보는 화면. */
const BuildingOrdinanceClausesPage = () => {
  const query = useBuildingOrdinanceClausesQuery()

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
          <div className='text-sm text-gray-500'>일조·높이 조례 테이블</div>
          <MainNav />
        </div>
      </header>
      <main className='mx-auto max-w-7xl px-6 py-8'>
        <QueryState query={query}>
          {(clauses) => <BuildingOrdinanceClausesTable clauses={clauses} />}
        </QueryState>
      </main>
    </div>
  )
}

export default BuildingOrdinanceClausesPage
