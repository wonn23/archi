import {Button, Drawer} from 'antd'
import {useState} from 'react'
import type {LegalSearchState} from '@/legal-search/legalSearchParams'
import LegalSearchPanel from './LegalSearchPanel'

interface LegalSearchDrawerProps {
  keyword: string | null
  onClose: () => void
}

/** 닫는 애니메이션이 끝나면 검색 상태만 지우고 다음 항목의 본문 검색으로 시작한다. */
const RelatedSearch = ({keyword}: {keyword: string}) => {
  const [state, setState] = useState<LegalSearchState>({
    keyword,
    searchScope: 'BODY',
    tab: 'laws',
    page: 1,
    includesUpcoming: false,
  })
  return <LegalSearchPanel state={state} onChange={setState} />
}

const LegalSearchDrawer = ({keyword, onClose}: LegalSearchDrawerProps) => (
  <Drawer
    title='관련 법규 검색'
    placement='right'
    size='min(540px, 100vw)'
    open={keyword !== null}
    onClose={onClose}
    destroyOnHidden
    classNames={{
      section: 'legal-drawer',
      header: 'max-[481px]:px-3',
      body: 'max-[481px]:p-3',
    }}
    extra={<Button onClick={onClose}>검토로 돌아가기</Button>}
  >
    <RelatedSearch keyword={keyword ?? ''} />
  </Drawer>
)

export default LegalSearchDrawer
