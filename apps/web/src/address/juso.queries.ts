import {getApi} from '@/lib/api'
import type {JusoSearchRequest, JusoSearchResult} from '@archi/types'
import {useInfiniteQuery} from '@tanstack/react-query'

export const MIN_KEYWORD_LENGTH = 2
const PAGE_SIZE = 10

/** 검색어로 주소를 10건씩 조회한다. 검색어가 두 글자보다 짧으면 조회하지 않는다. */
export const useJusoSearchQuery = (keyword: string) =>
  useInfiniteQuery({
    queryKey: ['juso', 'search', keyword],
    queryFn: ({pageParam}) => {
      const params: JusoSearchRequest = {
        keyword,
        currentPage: pageParam,
        countPerPage: PAGE_SIZE,
        hstryYn: 'N',
        firstSort: 'none',
        addInfoYn: 'N',
      }
      return getApi<JusoSearchResult>('/api/addresses/search', params)
    },
    initialPageParam: 1,
    getNextPageParam: ({totalCount}, _pages, lastPage) =>
      lastPage * PAGE_SIZE < totalCount ? lastPage + 1 : undefined,
    enabled: keyword.length >= MIN_KEYWORD_LENGTH,
    // "더 자세히 입력하세요" 같은 오류는 다시 불러도 같으므로 바로 알린다.
    retry: false,
    // 창을 오갈 때마다 불러온 쪽을 모두 다시 조회하지 않게 한다.
    staleTime: 5 * 60 * 1000,
  })
