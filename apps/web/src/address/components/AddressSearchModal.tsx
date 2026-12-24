import type {Address} from '@archi/types'
import {Modal} from 'antd'
import {type FunctionComponent, useRef, useState} from 'react'
import AddressSearch from '@/address/components/AddressSearch'
import AddressTable from '@/address/components/AddressTable'
import {useSearchJusoQuery} from '@/address/juso.queries'
import {useSearchHistoryStore} from '@/address/searchHistory.store'
import {QueryState} from '@/land/components/QueryState'

interface AddressSearchModalProps {
  open: boolean
  onSelect: (address: Address) => void
  onCancel: () => void
}

const FIRST_PAGE = {current: 1, pageSize: 10}

/** 주소를 검색해 하나를 고르는 모달. 닫아도 검색어와 결과가 남아 다시 열면 이어서 고를 수 있다. */
const AddressSearchModal: FunctionComponent<AddressSearchModalProps> = ({
  open,
  onSelect,
  onCancel,
}) => {
  const searchRef = useRef<HTMLDivElement>(null)
  const [keyword, setKeyword] = useState('')
  const [searchKeyword, setSearchKeyword] = useState('')
  const [pagination, setPagination] = useState(FIRST_PAGE)
  const {keywords, addKeyword, removeKeyword, clearKeywords} =
    useSearchHistoryStore()
  const jusoQuery = useSearchJusoQuery({
    keyword: searchKeyword,
    currentPage: pagination.current,
    countPerPage: pagination.pageSize,
    hstryYn: 'N',
    firstSort: 'none',
    addInfoYn: 'N',
  })
  const {isFetching, isError, refetch} = jusoQuery

  const handleSearch = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed) return
    setKeyword(trimmed)
    addKeyword(trimmed)
    // 실패한 검색을 같은 검색어로 다시 누르면 queryKey가 같아 요청이 나가지 않으므로 직접 다시 조회한다.
    if (isError && trimmed === searchKeyword && pagination.current === 1) {
      refetch()
    }
    setSearchKeyword(trimmed)
    // 새 검색은 항상 1페이지부터 보여 준다.
    setPagination((prev) => ({...prev, current: 1}))
  }

  return (
    <Modal
      title='주소 검색'
      open={open}
      onCancel={onCancel}
      footer={null}
      width={800}
      afterOpenChange={(isOpen) => {
        if (isOpen) searchRef.current?.querySelector('input')?.focus()
      }}
    >
      <div className='flex flex-col gap-4 pt-2'>
        <div ref={searchRef}>
          <AddressSearch
            value={keyword}
            onChange={setKeyword}
            onSearch={handleSearch}
            recentKeywords={keywords}
            onRemoveKeyword={removeKeyword}
            onClearKeywords={clearKeywords}
          />
        </div>
        {searchKeyword && (
          <QueryState query={jusoQuery}>
            {(data) => (
              <AddressTable
                data={data.items}
                loading={isFetching}
                pagination={{
                  ...pagination,
                  total: data.totalCount,
                  showSizeChanger: true,
                  pageSizeOptions: [10, 20, 50, 100],
                  showTotal: (total) => `검색 결과 ${total.toLocaleString()}건`,
                }}
                onPageChange={(current, pageSize) =>
                  setPagination({current, pageSize})
                }
                onSelect={onSelect}
              />
            )}
          </QueryState>
        )}
      </div>
    </Modal>
  )
}

export default AddressSearchModal
