import {legalDbEnabled} from '@/lib/legalDb'
import {defaultDatabase} from '@/legal-search/legalSearchParams'
import {Button, Drawer} from 'antd'
import {useState} from 'react'
import {legalDrawerClassNames} from '@/components/legalDrawer'
import type {LegalSearchState} from '@/legal-search/legalSearchParams'
import LegalSearchPanel from './LegalSearchPanel'

interface LegalSearchDrawerProps {
  context?: LegalSearchState['database']
  keyword: string | null
  onClose: () => void
}

/** 닫는 애니메이션이 끝나면 검색 상태만 지우고 다음 항목의 본문 검색으로 시작한다. */
const RelatedSearch = ({
  keyword,
  context,
}: {
  keyword: string
  context?: LegalSearchState['database']
}) => {
  const [state, setState] = useState<LegalSearchState>({
    database: legalDbEnabled ? (context ?? defaultDatabase()) : undefined,
    keyword,
    searchScope: 'BODY',
    tab: 'laws',
    page: 1,
    includesUpcoming: false,
  })
  return (
    <LegalSearchPanel state={state} context={context} onChange={setState} />
  )
}

const LegalSearchDrawer = ({
  keyword,
  context,
  onClose,
}: LegalSearchDrawerProps) => (
  <Drawer
    title='관련 법규 검색'
    placement='right'
    size='min(540px, 100vw)'
    open={keyword !== null}
    onClose={onClose}
    destroyOnHidden
    classNames={legalDrawerClassNames}
    extra={<Button onClick={onClose}>검토로 돌아가기</Button>}
  >
    <RelatedSearch context={context} keyword={keyword ?? ''} />
  </Drawer>
)

export default LegalSearchDrawer
