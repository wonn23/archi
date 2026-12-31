import styles from '@/admin/Admin.module.css'
import {RightOutlined, SearchOutlined} from '@ant-design/icons'
import type {LegalChange} from '@archi/types'
import {Checkbox, Empty, Input, Pagination} from 'antd'
import {useLayoutEffect, useRef} from 'react'
import {Link, useLocation, useSearchParams} from 'react-router'
import {useMobile} from '@/components/useMobile'
import {
  changePath,
  listParams,
  matchingChanges,
  pageOf,
  PAGE_SIZE,
  positionKey,
} from '@/legal-changes/changeNavigation'
import LegalChangeTitle from './LegalChangeTitle'

const LegalChangeList = ({changes}: {changes: LegalChange[]}) => {
  const [params, setParams] = useSearchParams()
  const {key, state} = useLocation()
  const restore = useRef<string | undefined>(state?.restoreId)
  const mobile = useMobile()
  const heading = useRef<HTMLHeadingElement>(null)
  const search = params.get('q') ?? ''
  const review = params.get('review') === '1'
  const filtered = matchingChanges(changes, params)
  const requested = Number(params.get('page'))
  const last = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const page = Number.isSafeInteger(requested)
    ? Math.max(1, Math.min(last, requested))
    : 1
  const start = (page - 1) * PAGE_SIZE
  const visible = filtered.slice(start, start + PAGE_SIZE)
  const update = (field: string, value: string) => {
    const next = listParams(params, 1)
    if (value) next.set(field, value)
    else next.delete(field)
    setParams(next, {replace: true})
  }

  // 처리 후 정렬 순서가 바뀌어도 행 번호가 아닌 개정 ID를 따라간다.
  useLayoutEffect(() => {
    const storageKey = positionKey(key)
    const id = sessionStorage.getItem(storageKey) ?? restore.current
    restore.current = undefined
    if (!id) return
    const offsetKey = storageKey + '-' + id
    const offset = sessionStorage.getItem(offsetKey)
    sessionStorage.removeItem(offsetKey)
    const index = filtered.findIndex((item) => item.id === id)
    const moved = index >= 0 && pageOf(index) !== page
    if (moved) {
      restore.current = id
      setParams(listParams(params, pageOf(index)), {
        replace: true,
      })
      sessionStorage.removeItem(storageKey)
      return
    }
    sessionStorage.removeItem(storageKey)
    const link = document.getElementById('change-' + id) ?? heading.current
    // 뒤로 가기에서 브라우저가 이전 페이지의 스크롤을 복원한 뒤 위치를 맞춘다.
    requestAnimationFrame(() => {
      if (!link?.isConnected) return
      link.focus({preventScroll: true})
      const top = Number(offset)
      const keepOffset = offset !== null && top >= 0 && top < window.innerHeight
      if (keepOffset) window.scrollBy(0, link.getBoundingClientRect().top - top)
      else link.scrollIntoView({block: 'center'})
    })
  }, [key, filtered, page, params, setParams])
  return (
    <section
      aria-labelledby='history-title'
      className='surface flex min-w-0 flex-col gap-4 p-3 min-[841px]:p-4 min-[1021px]:p-6'
    >
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h2
          ref={heading}
          tabIndex={-1}
          className='section-title strong m-0 scroll-mt-4'
          id='history-title'
        >
          개정 이력{' '}
          <span className='accent' aria-live='polite'>
            {filtered.length.toLocaleString('ko-KR')}건
          </span>
        </h2>
        {!!changes.length && (
          <div className='flex flex-wrap gap-3 items-center max-[601px]:w-full'>
            <Checkbox
              checked={review}
              onChange={(e) => update('review', e.target.checked ? '1' : '')}
            >
              재확인 필요만
            </Checkbox>
            <div className='w-full min-[601px]:w-72'>
              <label htmlFor='change-filter' className='sr-only'>
                법령명 또는 지자체 검색
              </label>
              <Input
                id='change-filter'
                className='rule-select max-[841px]:min-h-11'
                allowClear
                value={search}
                onChange={({target}) => update('q', target.value)}
                placeholder='법령명 또는 지자체 검색'
                prefix={<SearchOutlined aria-hidden='true' />}
              />
            </div>
          </div>
        )}
      </div>
      {!filtered.length ? (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={
            search || review
              ? '검색 조건에 맞는 개정이 없습니다.'
              : '저장된 개정 이력이 없습니다.'
          }
        />
      ) : (
        <ul className='m-0 list-none p-0'>
          {visible.map((change) => (
            <li key={change.id} className='separated'>
              <Link
                id={'change-' + change.id}
                className={`${styles.adminTask} flex gap-3 items-center px-2 py-3`}
                to={changePath(change.id, params, page)}
                state={{listKey: key}}
                onClick={(event) => {
                  sessionStorage.setItem(
                    positionKey(key) + '-' + change.id,
                    String(event.currentTarget.getBoundingClientRect().top),
                  )
                }}
              >
                <div className='min-w-0 flex-1'>
                  <LegalChangeTitle change={change} />
                </div>
                <RightOutlined className='accent' aria-hidden='true' />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {filtered.length > PAGE_SIZE && (
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <span className='secondary' role='status'>
            전체 {filtered.length}건 중 {start + 1}–{start + visible.length}건
          </span>
          <Pagination
            current={page}
            pageSize={PAGE_SIZE}
            total={filtered.length}
            showSizeChanger={false}
            simple={mobile ? {readOnly: true} : false}
            showLessItems
            onChange={(next) => {
              setParams(listParams(params, next), {replace: true})
              heading.current?.focus({preventScroll: true})
              heading.current?.scrollIntoView()
            }}
          />
        </div>
      )}
    </section>
  )
}
export default LegalChangeList
