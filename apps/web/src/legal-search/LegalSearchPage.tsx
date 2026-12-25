import {useSearchParams} from 'react-router'
import PageLayout from '@/components/PageLayout'
import LegalSearchPanel from '@/legal-search/components/LegalSearchPanel'
import {readSearchState, writeSearchState} from './legalSearchParams'

/** 독립 검색은 새로고침과 뒤로 가기에서도 검색 조건을 복원한다. */
const LegalSearchPage = () => {
  const [params, setParams] = useSearchParams()
  return (
    <PageLayout title='법규 검색'>
      <LegalSearchPanel
        state={readSearchState(params)}
        onChange={(state) => setParams(writeSearchState(state))}
      />
    </PageLayout>
  )
}

export default LegalSearchPage
