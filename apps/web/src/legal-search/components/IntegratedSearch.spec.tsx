import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {expect, it, vi} from 'vitest'
import ReviewExplorer from '@/legal-review/ReviewExplorer'
import {readSearchState} from '@/legal-search/legalSearchParams'
import LegalSearchPanel from './LegalSearchPanel'

vi.mock('@/lib/legalDb', () => ({legalDbEnabled: true}))

const render = (params: string) =>
  renderToStaticMarkup(
    <QueryClientProvider client={new QueryClient()}>
      <ReviewExplorer />
      <LegalSearchPanel
        state={readSearchState(new URLSearchParams(params), true)}
        onChange={() => {}}
      />
    </QueryClientProvider>,
  )

it('개발 DB 검색과 검토 도구를 먼저 제공하고 전환 훈련을 구분한다', () => {
  const html = render('area=5670000&asOf=2026-12-26')
  for (const label of [
    'DB 검색',
    '기존 검색',
    '법규 기준일',
    '5670000',
    '2026-12-26',
    '검토 기록',
    '신축 근거 탐색',
    '전환 훈련 기록',
  ]) {
    expect(html).toContain(label)
  }
  expect(html).not.toContain('시행예정 포함')
})

it('기존 검색을 선택하면 DB 조건 대신 기존 검색 범위를 표시한다', () => {
  const html = render('source=provider')
  expect(html).toContain('검색 범위')
  expect(html).not.toContain('법규 기준일')
})
