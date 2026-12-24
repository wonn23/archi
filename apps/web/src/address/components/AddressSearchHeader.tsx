import {Button} from 'antd'
import type {FunctionComponent} from 'react'
import type {AddressSearchState} from '@/address/useAddressSearch'

interface AddressSearchHeaderProps {
  search: AddressSearchState
  onClearHistory: () => void
}

/** 목록 위의 한 줄. 검색 중이면 결과 건수를, 아니면 최근 조회한 주소의 제목을 보여 준다. */
const AddressSearchHeader: FunctionComponent<AddressSearchHeaderProps> = ({
  search,
  onClearHistory,
}) => {
  const {isSearching, totalCount, query} = search
  if (!isSearching) {
    return (
      <div className='flex items-center justify-between px-3 py-1 text-xs text-gray-500'>
        최근 조회한 주소
        <Button type='link' size='small' onClick={onClearHistory}>
          전체 삭제
        </Button>
      </div>
    )
  }
  return (
    <div className='px-3 py-1.5 text-xs text-gray-500'>
      검색 결과 {totalCount.toLocaleString()}건
      {query.hasNextPage && ' · 번지까지 입력하면 더 정확합니다'}
    </div>
  )
}

export default AddressSearchHeader
