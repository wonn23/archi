import type {FunctionComponent} from 'react'
import {NavLink} from 'react-router'

const MENUS = [
  {to: '/legal-search', label: '법규 검색'},
  {to: '/regulation-limit-rules', label: '건폐율·용적률 조례'},
  {to: '/building-ordinance-clauses', label: '일조·높이 조례'},
  {to: '/parking-requirement-rules', label: '주차장 조례'},
]

/** 모든 화면의 상단 메뉴. 지금 보는 화면의 메뉴는 색으로 구분한다. */
const MainNav: FunctionComponent = () => (
  <nav className='ml-auto flex gap-4'>
    {MENUS.map(({to, label}) => (
      <NavLink
        key={to}
        to={to}
        className={({isActive}) =>
          `text-sm hover:text-blue-600 ${isActive ? 'font-semibold text-blue-600' : 'text-gray-600'}`
        }
      >
        {label}
      </NavLink>
    ))}
  </nav>
)

export default MainNav
