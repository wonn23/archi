import {Spin} from 'antd'
import type {FunctionComponent} from 'react'
import {
  type AddressSearchState,
  isKeywordError,
} from '@/address/useAddressSearch'
import AddressSearchError from './AddressSearchError'

/** 검색 결과 아래에 보여 주는 다음 쪽의 로딩·오류 */
const AddressSearchFooter: FunctionComponent<{search: AddressSearchState}> = ({
  search,
}) => {
  const {isSearching, results, query, loadMore} = search
  if (!isSearching || results.length === 0) return null
  if (query.isFetchingNextPage) {
    return <Spin size='small' className='block py-2' />
  }
  if (isKeywordError(query.error)) {
    return (
      <div className='px-3 py-2 text-xs text-gray-500'>
        {query.error?.message}
      </div>
    )
  }
  if (query.isFetchNextPageError) {
    return (
      <AddressSearchError message={query.error.message} onRetry={loadMore} />
    )
  }
  return null
}

export default AddressSearchFooter
