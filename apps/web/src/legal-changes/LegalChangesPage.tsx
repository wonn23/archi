import {useParams} from 'react-router'
import LegalChangeDetailPage from './LegalChangeDetailPage'
import AdminListState from '@/admin/AdminListState'
import LegalChangeList from '@/legal-changes/components/LegalChangeList'
import LegalCheckStatus from '@/legal-changes/components/LegalCheckStatus'
import {useLegalChangesQuery} from './legalChanges.queries'

const LegalChangesPage = () => {
  const {id} = useParams()
  const query = useLegalChangesQuery()
  return (
    <AdminListState query={query} title='법령 개정' itemName='개정'>
      {(data) => {
        const {changes, lastCheck} = data
        if (id) return <LegalChangeDetailPage id={id} changes={changes} />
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
