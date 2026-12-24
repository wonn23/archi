import {uniqBy} from 'lodash'
import {useState} from 'react'
import {ApiError} from '@/lib/api'
import {useDebouncedValue} from '@/lib/useDebouncedValue'
import {toAddress} from './address'
import {useJusoSearchQuery} from './juso.queries'

/** 검색어를 고치면 되는 거절. 장애가 아니므로 오류 상자와 "다시 시도" 대신 안내 문장으로 보여 준다. */
export const isKeywordError = (error: Error | null) =>
  error instanceof ApiError && error.code === 'JusoKeywordError'

/** 주소 검색 입력칸의 글자와, 그 글자로 조회한 결과 */
export const useAddressSearch = () => {
  const [text, setText] = useState('')
  // 고른 주소가 입력칸에 남아 있을 때는 그 주소로 다시 검색하지 않는다.
  const [isTyped, setIsTyped] = useState(false)
  const [enteredKeyword, setEnteredKeyword] = useState('')

  const keyword = isTyped ? text.trim() : ''
  const debouncedKeyword = useDebouncedValue(keyword)
  // Enter를 누르면 입력이 멈추기를 기다리지 않고 바로 검색한다.
  const searchKeyword = enteredKeyword === keyword ? keyword : debouncedKeyword
  const isSettled = searchKeyword === keyword
  const query = useJusoSearchQuery(searchKeyword)
  // 검색어를 고치는 동안에는 앞선 검색어의 결과를 고르지 못하게 감춘다.
  const pages = isSettled ? (query.data?.pages ?? []) : []

  const typeText = (value: string) => {
    setText(value)
    setIsTyped(true)
  }

  /** 고른 주소를 입력칸에 채운다. */
  const fillText = (value: string) => {
    setText(value)
    setIsTyped(false)
  }

  const searchNow = () => {
    // 실패한 검색을 같은 검색어로 다시 누르면 queryKey가 같아 요청이 나가지 않으므로 직접 다시 조회한다.
    if (query.isError && !isKeywordError(query.error) && isSettled) {
      query.refetch()
    }
    setEnteredKeyword(keyword)
  }

  const loadMore = () => {
    if (query.hasNextPage && !query.isFetching) query.fetchNextPage()
  }

  return {
    text,
    keyword,
    isSearching: keyword !== '',
    isLoading: !isSettled || query.isFetching,
    results: uniqBy(
      pages.flatMap(({items}) => items.map(toAddress)),
      'id',
    ),
    totalCount: pages[0]?.totalCount ?? 0,
    query,
    typeText,
    fillText,
    clearText: () => setText(''),
    searchNow,
    loadMore,
  }
}

export type AddressSearchState = ReturnType<typeof useAddressSearch>
