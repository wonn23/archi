import MainNav from '@/components/MainNav'
import {QueryState} from '@/land/components/QueryState'
import ParkingRequirementRulesTable from '@/parking-requirements/components/ParkingRequirementRulesTable'
import UncollectedOrdinances from '@/parking-requirements/components/UncollectedOrdinances'
import {useParkingRequirementRulesQuery} from '@/parking-requirements/parkingRequirement.queries'
import {Link} from 'react-router'

/** 전국 주차장 조례의 부설주차장 설치기준을 보는 화면. */
const ParkingRequirementRulesPage = () => {
  const query = useParkingRequirementRulesQuery()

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
          <div className='text-sm text-gray-500'>주차장 조례 테이블</div>
          <MainNav />
        </div>
      </header>
      <main className='mx-auto max-w-7xl px-6 py-8'>
        <QueryState query={query}>
          {({rules, uncollected}) => (
            <div className='flex flex-col gap-4'>
              <UncollectedOrdinances ordinances={uncollected} />
              <ParkingRequirementRulesTable rules={rules} />
            </div>
          )}
        </QueryState>
      </main>
    </div>
  )
}

export default ParkingRequirementRulesPage
