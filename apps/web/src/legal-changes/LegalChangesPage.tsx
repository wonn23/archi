import AdminListState from '@/admin/AdminListState'
import LegalChangeList from '@/legal-changes/components/LegalChangeList'
import LegalCheckStatus from '@/legal-changes/components/LegalCheckStatus'
import {useLegalChangesQuery} from './legalChanges.queries'

const LegalChangesPage = () => {
  const query = useLegalChangesQuery()
  return (
    <AdminListState query={query} title='법령 개정' itemName='개정'>
      {(data) => {
        const {changes, lastCheck} = data
        return (
          <>
            <LegalCheckStatus legalChanges={data} now={query.dataUpdatedAt} />
            {(lastCheck || changes.length > 0) && (
              <LegalChangeList changes={changes} />
            )}
          </>
        )
      }}
    </AdminListState>
  )
}
export default LegalChangesPage
