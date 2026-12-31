import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router'
import {afterEach, describe, expect, it, vi} from 'vitest'
import App from '@/App'
import {resetReview, startReview, useReviewSession} from '@/land/reviewSession'

// 정적 렌더링에서 브라우저처럼 현재 선택한 대지의 스냅샷을 읽는다.
vi.mock(import('@/land/reviewSession'), async (load) => {
  const actual = await load()
  const store = actual.useReviewSession
  return {
    ...actual,
    useReviewSession: Object.assign(
      <T,>(select: (state: ReturnType<typeof store.getState>) => T) =>
        select(store.getState()),
      store,
    ),
  }
})

const renderPage = (path: string) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )

const address = {
  id: 'a',
  pnu: '123',
  roadAddress: '시험로 1',
  jibunAddress: '',
  buildingName: '',
  zipCode: '',
}

describe('홈과 대지 검토 경로', () => {
  afterEach(() => {
    useReviewSession.setState(useReviewSession.getInitialState())
  })

  it('홈·대지 검토·잘못된 주소에서 준비 중인 기능을 노출하지 않는다', () => {
    startReview(address)
    for (const path of ['/', '/land-review', '/unknown', '/legal-search']) {
      const html = renderPage(path)
      expect(html.match(/법규 검색/g) ?? []).toHaveLength(
        path === '/land-review' ? 1 : 0,
      )
      expect(html).not.toMatch(
        /신축 근거 탐색|검토 기록|내 프로젝트|href="\/legal-search"/,
      )
    }
  })

  it('주소가 없으면 대지 검토 메뉴가 홈으로 연결된다', () => {
    const html = renderPage('/')
    expect(html).toContain('이 땅에 얼마나')
    expect(html).toMatch(/href="\/"[^>]*>대지 검토</)
    expect(html).not.toContain('href="/land-review"')
  })

  it('주소를 선택하면 대지 검토 메뉴에서 계획을 이어간다', () => {
    startReview(address)
    expect(renderPage('/')).toContain('href="/land-review"')
    const html = renderPage('/land-review')
    expect(html).toContain('시험로 1')
    expect(html).toContain('건축계획')
  })

  it('같은 필지만 입력과 검토 상태를 유지하고 초기화해도 주소는 남긴다', () => {
    startReview(address)
    const plan = {landUseNm: '업무시설', buildingArea: 0, siteArea: 123.4567}
    useReviewSession.setState({
      plan,
      view: '원자료',
      expanded: ['plans'],
      scroll: 120,
    })
    startReview({...address, id: 'b'})
    expect(useReviewSession.getState()).toMatchObject({
      plan,
      view: '원자료',
      expanded: ['plans'],
      scroll: 120,
    })
    resetReview()
    expect(useReviewSession.getState()).toMatchObject({
      address: {id: 'b'},
      view: '검토 결과',
      expanded: [],
      scroll: 0,
    })
    useReviewSession.setState({plan})
    startReview({...address, pnu: '456'})
    expect(useReviewSession.getState().plan).toEqual({landUseNm: ''})
  })
})
