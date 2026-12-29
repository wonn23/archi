import axios from 'axios'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {fetchSearchPage} from './database.queries'
import {readSearchState, writeSearchState} from './legalSearchParams'

const request = {
  query: '건축법 제55조',
  asOf: '2026-12-26',
  jurisdiction: '5670000',
}
const page = {generationId: 42, knownAt: '2026-12-26T00:00:00Z', cursor: '다음'}
const response = {
  ...page,
  asOf: request.asOf,
  complete: false,
  missing: ['연혁 확인 필요'],
  items: [],
  suggestions: [],
  nextCursor: null,
  error: null,
}
afterEach(() => {
  vi.restoreAllMocks()
})
describe('DB 검색 계약', () => {
  it('검색 조건과 기존 탭을 복원하되 커서와 필지 정보는 저장하지 않는다', () => {
    const state = readSearchState(
      new URLSearchParams(
        'source=db&q=건폐율&asOf=2026-12-26&area=5670000&tab=ordinances&cursor=private&pnu=private',
      ),
    )
    const params = writeSearchState(state)
    expect(params.toString()).not.toContain('private')
    expect(readSearchState(params)).toEqual(state)
    expect(state.database).toEqual({
      asOf: request.asOf,
      jurisdiction: request.jurisdiction,
    })
  })
  it('두 번째 쪽에 같은 검색 조건과 커서를 전송하고 누락 사유를 보존한다', async () => {
    const post = vi.spyOn(axios, 'post').mockResolvedValue({data: response})
    expect(await fetchSearchPage(request, page)).toEqual(response)
    expect(post).toHaveBeenCalledWith(
      '/api/legal/search',
      {...request, cursor: page.cursor, limit: 10},
      expect.anything(),
    )
  })
  it.each([
    {generationId: 43},
    {asOf: '2026-12-27'},
    {knownAt: '2026-12-26T01:00:00Z'},
    {nextCursor: page.cursor},
  ])('다른 세대·시점·중복 커서를 차단한다 %j', async (change) => {
    vi.spyOn(axios, 'post').mockResolvedValue({data: {...response, ...change}})
    await expect(fetchSearchPage(request, page)).rejects.toMatchObject({
      status: 409,
    })
  })
  it.each([400, 409, 503])(
    '오류 %i의 재시도 여부를 보존한다',
    async (status) => {
      const error = {retryable: status !== 400, message: '확인 필요'}
      vi.spyOn(axios, 'post').mockRejectedValue({
        isAxiosError: true,
        response: {status, data: {error}},
      })
      await expect(fetchSearchPage(request, null)).rejects.toMatchObject({
        status,
        ...error,
      })
    },
  )
})
