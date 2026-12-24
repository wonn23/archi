import {ExportOutlined} from '@ant-design/icons'
import type {LegalSearchResult} from '@archi/types'
import type {UseQueryResult} from '@tanstack/react-query'
import {Button, Empty, Pagination, Tag} from 'antd'
import type {FunctionComponent} from 'react'
import {QueryState} from '@/land/components/QueryState'
import {LEGAL_SEARCH_PAGE_SIZE} from '@/legal-search/legalSearch.queries'
import {openLawSourcePopup} from '@/legal-search/lawSourcePopup'

export interface SearchResultRow {
  key: string
  /** 새 창으로 여는 법제처 원문 주소 */
  url: string
  title: string
  /** 제목 앞에 붙이는 표시(예: 시행예정) */
  tag?: string
  /** 제목 아래에 이어 적는 설명 */
  details: string[]
}

interface SearchResultListProps<T> {
  query: UseQueryResult<LegalSearchResult<T>>
  toRow: (item: T) => SearchResultRow
  page: number
  onPageChange: (page: number) => void
  /** 이름으로 찾아 결과가 없을 때 본문에서 다시 찾는다. 이미 본문에서 찾고 있으면 없다. */
  onSearchBody?: () => void
}

const ResultRow: FunctionComponent<{row: SearchResultRow}> = ({row}) => {
  const {url, title, tag, details} = row
  return (
    <li className='separated px-4 py-4'>
      <a
        href={url}
        target='_blank'
        rel='noreferrer'
        onClick={openLawSourcePopup}
        className='section-title strong'
      >
        {tag && <Tag color='orange'>{tag}</Tag>}
        {title}{' '}
        <ExportOutlined aria-label='새 창에서 열기' className='caption' />
      </a>
      <div className='mt-1 secondary'>
        {details.filter(Boolean).join(' · ')}
      </div>
    </li>
  )
}

/** 검색 결과 한 쪽과 쪽 번호. */
const SearchResultList = <T,>({
  query,
  toRow,
  page,
  onPageChange,
  onSearchBody,
}: SearchResultListProps<T>) => (
  <QueryState query={query}>
    {({totalCount, items}) =>
      items.length === 0 ? (
        <Empty description='검색 결과가 없습니다' className='py-10'>
          {onSearchBody && (
            <Button onClick={onSearchBody}>본문에서 찾기</Button>
          )}
        </Empty>
      ) : (
        <div
          className='flex flex-col gap-4'
          aria-busy={query.isPlaceholderData}
        >
          <ul className='m-0 list-none surface p-0'>
            {items.map((item) => {
              const row = toRow(item)
              return <ResultRow key={row.key} row={row} />
            })}
          </ul>
          <Pagination
            responsive
            align='center'
            current={page}
            total={totalCount}
            pageSize={LEGAL_SEARCH_PAGE_SIZE}
            showSizeChanger={false}
            hideOnSinglePage
            onChange={onPageChange}
          />
        </div>
      )
    }
  </QueryState>
)

export default SearchResultList
