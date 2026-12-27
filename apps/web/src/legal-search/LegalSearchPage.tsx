import {legalDbEnabled} from '@/lib/legalDb'
import ReviewExplorer from '@/legal-review/ReviewExplorer'
import {useSearchParams} from 'react-router'
import PageLayout from '@/components/PageLayout'
import LegalSearchPanel from '@/legal-search/components/LegalSearchPanel'
import {readSearchState, writeSearchState} from './legalSearchParams'

/** 독립 검색은 새로고침과 뒤로 가기에서도 검색 조건을 복원한다. */
const LegalSearchPage = () => {
  const [params, setParams] = useSearchParams()
  const state = readSearchState(params, legalDbEnabled)
  const {database} = state
  return (
    <PageLayout title='법규 검색'>
      {legalDbEnabled && (
        <div className='flex flex-wrap justify-end gap-2'>
          <span className='mr-auto self-center text-sm'>
            {import.meta.env.DEV && '개발용 DB · '}2026-12-26 보존 자료 · 신규
            자동 판정 보류
          </span>
          <ReviewExplorer
            initial={{
              asOf: database?.asOf || null,
              jurisdiction:
                database?.jurisdiction.match(/^\d{7}$/)?.[0] ?? null,
            }}
          />
        </div>
      )}
      <LegalSearchPanel
        state={state}
        onChange={(state) => setParams(writeSearchState(state, legalDbEnabled))}
      />
    </PageLayout>
  )
}

export default LegalSearchPage
