import {useLegalChangesQuery} from '@/legal-changes/legalChanges.queries'
import {MenuOutlined} from '@ant-design/icons'
import {Badge, Button, Drawer, Grid} from 'antd'
import {type FunctionComponent, useState} from 'react'
import {NavLink} from 'react-router'

const LEGAL_CHANGES_PATH = '/legal-changes'

const MENUS = [
  {to: '/legal-search', label: '법규 검색'},
  {to: '/regulation-limit-rules', label: '건폐율·용적률 조례'},
  {to: '/building-ordinance-clauses', label: '일조·높이 조례'},
  {to: '/parking-requirement-rules', label: '주차장 조례'},
  {to: LEGAL_CHANGES_PATH, label: '법령 개정'},
]

/** 좁은 화면에서는 메뉴를 따로 열어 긴 조례 이름도 한 줄로 읽을 수 있게 한다. */
const MainNav: FunctionComponent = () => {
  const {data} = useLegalChangesQuery()
  const {lg} = Grid.useBreakpoint()
  const [open, setOpen] = useState(false)
  const links = (
    <nav
      aria-label='주 메뉴'
      className={lg ? 'ml-auto flex gap-4' : 'flex flex-col gap-2'}
    >
      {MENUS.map(({to, label}) => (
        <NavLink
          key={to}
          to={to}
          className='nav-link flex min-h-11 items-center gap-1 py-2'
          onClick={() => setOpen(false)}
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
  if (lg) return links
  return (
    <div className='ml-auto shrink-0'>
      <Button
        aria-label='주 메뉴 열기'
        aria-expanded={open}
        aria-haspopup='dialog'
        icon={<MenuOutlined />}
        size='large'
        onClick={() => setOpen(true)}
      />
      <Drawer
        title='주 메뉴'
        size='min(320px, 90vw)'
        open={open}
        onClose={() => setOpen(false)}
      >
        {links}
      </Drawer>
    </div>
  )
}

export default MainNav
