import {ArrowLeftOutlined} from '@ant-design/icons'
import type {LegalChange} from '@archi/types'
import {Button, Empty} from 'antd'
import {useLayoutEffect, useRef} from 'react'
import {useLocation, useNavigate, useSearchParams} from 'react-router'
import {
  changeListPath,
  changePath,
  listParams,
  matchingChanges,
  pageOf,
  positionKey,
} from './changeNavigation'
import LegalChangeBody from './components/LegalChangeBody'

const LegalChangeDetailPage = ({
  id,
  changes,
}: {
  id: string
  changes: LegalChange[]
}) => {
  const {state} = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const heading = useRef<HTMLHeadingElement>(null)
  const listKey = state?.listKey
  const filtered = matchingChanges(changes, params)
  const index = filtered.findIndex((item) => item.id === id)
  const change = changes.find((item) => item.id === id)
  useLayoutEffect(() => {
    if (listKey) sessionStorage.setItem(positionKey(listKey), id)
    heading.current?.focus({preventScroll: true})
    window.scrollTo(0, 0)
  }, [id, listKey])
  const back = () => {
    if (listKey) void navigate(-1)
    else
      void navigate(
        {
          pathname: changeListPath,
          search: listParams(params, Number(params.get('page'))).toString(),
        },
        {replace: true, state: {restoreId: id}},
      )
  }
  const move = (next: number) => {
    const target = filtered[next]
    if (target)
      void navigate(changePath(target.id, params, pageOf(next)), {
        replace: true,
        state,
      })
  }
  return (
    <>
      <div className='flex items-center justify-between gap-2 flex-wrap'>
        <Button
          className='min-h-11'
          icon={<ArrowLeftOutlined aria-hidden='true' />}
          onClick={back}
        >
          개정 이력으로
        </Button>
        {index >= 0 && (
          <div className='flex items-center gap-2'>
            <Button
              className='min-h-11'
              disabled={index === 0}
              onClick={() => move(index - 1)}
            >
              이전 문서
            </Button>
            <span className='secondary'>
              {index + 1} / {filtered.length}
            </span>
            <Button
              className='min-h-11'
              disabled={index === filtered.length - 1}
              onClick={() => move(index + 1)}
            >
              다음 문서
            </Button>
          </div>
        )}
      </div>
      {change ? (
        <section className='surface min-w-0 flex flex-col gap-3 p-3 min-[841px]:p-4 min-[1021px]:p-6'>
          <h1 ref={heading} tabIndex={-1} className='address-title strong m-0'>
            {change.documentName}
          </h1>
          <div className='accent strong flex gap-3 flex-wrap'>
            {change.localGovernmentName && (
              <span>{change.localGovernmentName}</span>
            )}
            <span>
              {change.isAbolished ? '폐지' : '시행'}
              {change.isUpcoming ? ' 예정일' : '일'} {change.effectiveFrom}
            </span>
          </div>
          <LegalChangeBody key={id} change={change} />
        </section>
      ) : (
        <Empty description='해당 개정 이력을 찾을 수 없습니다.' />
      )}
    </>
  )
}
export default LegalChangeDetailPage
