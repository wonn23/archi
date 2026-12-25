import {ClockCircleOutlined, ExportOutlined} from '@ant-design/icons'
import type {LegalSearchResult} from '@archi/types'
import type {UseQueryResult} from '@tanstack/react-query'
import {Button, Empty, Grid, Pagination, Tag} from 'antd'
import type {ReactNode} from 'react'
import {QueryState} from '@/land/components/QueryState'
import {LEGAL_SEARCH_PAGE_SIZE} from '@/legal-search/legalSearch.queries'
import type {LegalSearchScope} from '@/legal-search/legalSearchParams'
import {openLawSourcePopup} from '@/legal-search/lawSourcePopup'

export interface SearchResultRow {
  key: string
  url: string
  title: string
  tag?: string
  details: string[]
}

interface SearchResultListProps<T> {
  name: string
  keyword: string
  searchScope: LegalSearchScope
  query: UseQueryResult<LegalSearchResult<T>>
  toRow: (item: T) => SearchResultRow
  page: number
  onPageChange: (page: number) => void
  onSearchBody?: () => void
  filter?: ReactNode
}

const ResultRow = ({row}: {row: SearchResultRow}) => {
  const {url, title, tag, details} = row
  return (
    <li className='separated py-4'>
      <a
        href={url}
        target='_blank'
        rel='noreferrer'
        onClick={openLawSourcePopup}
        className='legal-result flex items-start justify-between gap-3'
      >
        <span className='min-w-0'>
          {tag && (
            <Tag
              color='warning'
              className='body-copy'
              icon={<ClockCircleOutlined aria-hidden='true' />}
            >
              {tag}
            </Tag>
          )}
          <span className='legal-result-title strong'>{title}</span>
        </span>
        <span className='shrink-0'>
          공식 원문{' '}
          <ExportOutlined aria-hidden='true' className='max-[461px]:hidden' />
          <span className='sr-only'> (새 창에서 열기)</span>
        </span>
      </a>
      <div className='secondary mt-1'>
        {details.filter(Boolean).join(' · ')}
      </div>
    </li>
  )
}

const SearchResultList = <T,>({
  name,
  keyword,
  searchScope,
  query,
  toRow,
  page,
  onPageChange,
  onSearchBody,
  filter,
}: SearchResultListProps<T>) => {
  const {data, isError, isLoading} = query
  const {xs} = Grid.useBreakpoint()
  const scope = searchScope === 'BODY' ? '본문' : '이름'
  const count = data && `${data.totalCount.toLocaleString('ko-KR')}건`
  return (
    <div aria-busy={isLoading}>
      <div className='flex flex-wrap items-center justify-between gap-2 pb-3'>
        <div role='status' className='secondary min-w-0'>
          <strong className='body-copy strong'>‘{keyword}’</strong> {scope} 검색
          · {name}{' '}
          <span className='accent strong'>
            {isError ? '조회 실패' : (count ?? '조회 중')}
          </span>
        </div>
        {filter}
      </div>
      <QueryState query={query} title={name}>
        {({totalCount, items}) =>
          items.length === 0 && totalCount > 0 ? (
            <Empty description='이 페이지에는 결과가 없습니다' className='py-8'>
              <Button onClick={() => onPageChange(1)}>첫 페이지로 이동</Button>
            </Empty>
          ) : items.length === 0 ? (
            <Empty description='검색 결과가 없습니다' className='py-8'>
              {onSearchBody && (
                <Button onClick={onSearchBody}>본문에서 찾기</Button>
              )}
            </Empty>
          ) : (
            <>
              <ul className='legal-results m-0 list-none p-0'>
                {items.map((item) => {
                  const row = toRow(item)
                  return <ResultRow key={row.key} row={row} />
                })}
              </ul>
              <Pagination
                className='mt-4'
                simple={xs && {readOnly: true}}
                showLessItems
                align='center'
                current={page}
                total={totalCount}
                pageSize={LEGAL_SEARCH_PAGE_SIZE}
                showSizeChanger={false}
                hideOnSinglePage
                onChange={onPageChange}
              />
            </>
          )
        }
      </QueryState>
    </div>
  )
}

export default SearchResultList
