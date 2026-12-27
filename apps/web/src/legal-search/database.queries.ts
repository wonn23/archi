import type {
  LegalSearchRequest,
  LegalSearchResponse,
  LegalSearchFailure,
} from '@archi/types'
import {useInfiniteQuery} from '@tanstack/react-query'
import axios from 'axios'

export class SearchFailure extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly retryable: boolean,
  ) {
    super(message)
  }
}

interface PageKey {
  cursor: string
  generationId: number
  knownAt: string
}

export const fetchSearchPage = async (
  request: LegalSearchRequest,
  page: PageKey | null,
  signal?: AbortSignal,
) => {
  const {asOf} = request
  try {
    const {data} = await axios.post<LegalSearchResponse>(
      '/api/legal/search',
      {...request, limit: 10, cursor: page?.cursor ?? null},
      {signal, timeout: 15000},
    )
    if (
      !Array.isArray(data?.items) ||
      !Number.isInteger(data.generationId) ||
      !Array.isArray(data.missing) ||
      !Array.isArray(data.suggestions) ||
      typeof data.complete !== 'boolean' ||
      !data.knownAt
    )
      throw new SearchFailure(503, '검색 응답을 확인할 수 없습니다.', true)
    if (
      data.asOf !== asOf ||
      (page &&
        (data.generationId !== page.generationId ||
          data.knownAt !== page.knownAt ||
          data.nextCursor === page.cursor))
    )
      throw new SearchFailure(409, '검색 기준이 바뀌었습니다.', true)
    return data
  } catch (error) {
    if (!axios.isAxiosError<LegalSearchFailure>(error)) throw error
    const failure = error.response?.data?.error
    const status = error.response?.status ?? 0
    throw new SearchFailure(
      status,
      failure?.message ||
        (status === 400
          ? '검색어, 관할과 기준일을 확인하세요.'
          : '검색 서버에 연결할 수 없습니다.'),
      failure?.retryable ?? status !== 400,
    )
  }
}

export const useInfiniteDatabaseSearchQuery = (
  request: LegalSearchRequest,
  attempt: number,
  enabled: boolean,
) =>
  useInfiniteQuery({
    queryKey: ['legal-direct', request, attempt],
    queryFn: ({pageParam, signal}) =>
      fetchSearchPage(request, pageParam, signal),
    initialPageParam: null as PageKey | null,
    getNextPageParam: ({nextCursor, generationId, knownAt}) =>
      nextCursor ? {cursor: nextCursor, generationId, knownAt} : undefined,
    enabled,
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
    networkMode: 'always',
  })
