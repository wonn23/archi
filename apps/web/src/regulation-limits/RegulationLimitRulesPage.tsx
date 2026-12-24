import PageLayout from '@/components/PageLayout'
import {QueryState} from '@/land/components/QueryState'
import {useRegulationLimitRulesQuery} from '@/regulation-limits/regulationLimits.queries'
import RegulationLimitRulesTable from '@/regulation-limits/components/RegulationLimitRulesTable'

/** 건폐율·용적률 조례 테이블을 보는 화면. */
const RegulationLimitRulesPage = () => {
  const query = useRegulationLimitRulesQuery()

  return (
    <PageLayout title='건폐율·용적률 조례 테이블'>
      <QueryState query={query}>
        {(rules) => <RegulationLimitRulesTable rules={rules} />}
      </QueryState>
    </PageLayout>
  )
}

export default RegulationLimitRulesPage
