import {QueryState} from '@/land/components/QueryState'
import {useBuildingOrdinanceClausesQuery} from '@/regulation-limits/regulationLimits.queries'
import BuildingOrdinanceClausesTable from '@/regulation-limits/components/BuildingOrdinanceClausesTable'

/** 일조·높이 조례 테이블을 보는 화면. */
const BuildingOrdinanceClausesPage = () => {
  const query = useBuildingOrdinanceClausesQuery()

  return (
    <QueryState query={query}>
      {(clauses) => <BuildingOrdinanceClausesTable clauses={clauses} />}
    </QueryState>
  )
}

export default BuildingOrdinanceClausesPage
