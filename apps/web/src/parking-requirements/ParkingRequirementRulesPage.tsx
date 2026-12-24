import PageLayout from '@/components/PageLayout'
import {QueryState} from '@/land/components/QueryState'
import ParkingRequirementRulesTable from '@/parking-requirements/components/ParkingRequirementRulesTable'
import UncollectedOrdinances from '@/parking-requirements/components/UncollectedOrdinances'
import {useParkingRequirementRulesQuery} from '@/parking-requirements/parkingRequirement.queries'

/** 전국 주차장 조례의 부설주차장 설치기준을 보는 화면. */
const ParkingRequirementRulesPage = () => {
  const query = useParkingRequirementRulesQuery()

  return (
    <PageLayout title='주차장 조례 테이블'>
      <QueryState query={query}>
        {({rules, uncollected}) => (
          <div className='flex flex-col gap-4'>
            <UncollectedOrdinances ordinances={uncollected} />
            <ParkingRequirementRulesTable rules={rules} />
          </div>
        )}
      </QueryState>
    </PageLayout>
  )
}

export default ParkingRequirementRulesPage
