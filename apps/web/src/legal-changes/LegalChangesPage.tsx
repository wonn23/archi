import {QueryState} from '@/land/components/QueryState'
import LegalChangeList from '@/legal-changes/components/LegalChangeList'
import LegalCheckStatus from '@/legal-changes/components/LegalCheckStatus'
import {useLegalChangesQuery} from '@/legal-changes/legalChanges.queries'

/** 법령·조례 개정과 그 때문에 다시 확인할 규칙을 보는 화면. */
const LegalChangesPage = () => {
  const query = useLegalChangesQuery()

  return (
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
  )
}

export default LegalChangesPage
