import {Spin} from 'antd'
import type {FunctionComponent, ReactNode} from 'react'
import {MIN_KEYWORD_LENGTH} from '@/address/juso.queries'
import {
  type AddressSearchState,
  isKeywordError,
} from '@/address/useAddressSearch'
import AddressSearchError from './AddressSearchError'

/** 목록 대신 보여 주는 안내. antd 기본색은 비활성 글자색이라 읽기 어려워 진하게 쓴다. */
const Guide = ({children}: {children: ReactNode}) => (
  <span className='text-gray-600'>{children}</span>
)

/** 검색 결과가 없을 때 목록 자리에 보여 주는 안내·로딩·오류 */
const AddressSearchEmpty: FunctionComponent<{search: AddressSearchState}> = ({
  search,
}) => {
  const {keyword, isLoading, query} = search
  if (keyword.length < MIN_KEYWORD_LENGTH) {
    return <Guide>두 글자 이상 입력하세요</Guide>
  }
  if (isLoading) return <Spin className='block py-4' />
  if (isKeywordError(query.error)) return <Guide>{query.error?.message}</Guide>
  if (query.isError) {
    return (
      <AddressSearchError
        message={query.error.message}
        onRetry={() => query.refetch()}
      />
    )
  }
  return (
    <Guide>검색 결과가 없습니다. 도로명이나 지번을 다시 확인해 주세요</Guide>
  )
}

export default AddressSearchEmpty
