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
    <li className='border-b border-gray-100 px-5 py-4 last:border-b-0'>
      <a
        href={url}
        target='_blank'
        rel='noreferrer'
        onClick={openLawSourcePopup}
        className='text-base font-medium text-gray-900 hover:text-blue-600'
      >
        {tag && <Tag color='orange'>{tag}</Tag>}
        {title}{' '}
        <ExportOutlined
          aria-label='새 창에서 열기'
          className='text-xs text-gray-400'
        />
      </a>
      <div className='mt-1 text-sm text-gray-500'>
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
          className={`flex flex-col gap-4 ${query.isPlaceholderData ? 'opacity-50' : ''}`}
        >
          <ul className='!m-0 list-none rounded-lg border border-solid border-gray-200 bg-white p-0'>
            {items.map((item) => {
              const row = toRow(item)
              return <ResultRow key={row.key} row={row} />
            })}
          </ul>
          <Pagination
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
