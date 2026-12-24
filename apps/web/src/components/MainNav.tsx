import {useLegalChangesQuery} from '@/legal-changes/legalChanges.queries'
import {Badge} from 'antd'
import type {FunctionComponent} from 'react'
import {NavLink} from 'react-router'

const LEGAL_CHANGES_PATH = '/legal-changes'

const MENUS = [
  {to: '/legal-search', label: '법규 검색'},
  {to: '/regulation-limit-rules', label: '건폐율·용적률 조례'},
  {to: '/building-ordinance-clauses', label: '일조·높이 조례'},
  {to: '/parking-requirement-rules', label: '주차장 조례'},
  {to: LEGAL_CHANGES_PATH, label: '법령 개정'},
]

/** 모든 화면의 상단 메뉴. 지금 보는 화면의 메뉴는 색으로 구분하고, 개정으로 재확인이 필요한 규칙 수를 배지로 보여 준다. */
const MainNav: FunctionComponent = () => {
  const {data} = useLegalChangesQuery()
  return (
    <nav className='ml-auto flex gap-4'>
      {MENUS.map(({to, label}) => (
        <NavLink
          key={to}
          to={to}
          className={({isActive}) =>
            `flex items-center gap-1 text-sm hover:text-blue-600 ${isActive ? 'font-semibold text-blue-600' : 'text-gray-600'}`
          }
        >
          {label}
          {to === LEGAL_CHANGES_PATH && (
            <Badge
              size='small'
              count={data?.reviewRuleCount}
              title='재확인이 필요한 규칙 수'
            />
          )}
        </NavLink>
      ))}
    </nav>
  )
}

export default MainNav
