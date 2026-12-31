import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {MemoryRouter} from 'react-router'
import {describe, expect, it} from 'vitest'
import App from '@/App'

const renderRoute = (path: string, client = new QueryClient()) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )

describe('운영 화면', () => {
  it('일반 화면에는 운영 메뉴와 법령 개정 조회가 없다', () => {
    const client = new QueryClient()
    const html = renderRoute('/', client)
    expect(html).toContain('주 메뉴')
    expect(html).not.toContain('/admin')
    expect(html).not.toContain('법령 개정')
    expect(client.getQueryState(['legal-changes'])).toBeUndefined()
  })

  it.each([
    ['/admin', '운영 홈'],
    ['/admin/rule-sets', '규칙 검수'],
    ['/admin/legal-changes', '법령 개정'],
  ])('%s에서 전용 헤더와 현재 메뉴, 제목을 표시한다', (path, title) => {
    const html = renderRoute(path)
    expect(html).toContain('개발자·운영자 전용')
    expect(html).toContain('aria-label="운영 메뉴"')
    expect(html).not.toContain('aria-label="주 메뉴"')
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
    expect(html.match(/<a [^>]*aria-current="page"[^>]*>/)?.[0]).toContain(
      `href="${path}"`,
    )
    expect(html).toContain(`>${title}</h1>`)
  })

  it.each([
    ['/admin/regulation-limit-rules', '건폐율·용적률'],
    ['/admin/building-ordinance-clauses', '일조·높이'],
    ['/admin/parking-requirement-rules', '부설주차장'],
    ['/admin/setback-rules', '대지 안의 공지'],
    ['/admin/open-space-rules', '공개공지'],
    ['/admin/building-use-rules', '건물 용도'],
  ])('%s에서 규칙 조회와 %s 탭을 함께 표시한다', (path, label) => {
    const html = renderRoute(path)
    const menu = html.match(/<nav aria-label="운영 메뉴".*?<\/nav>/)?.[0] ?? ''
    expect(menu.match(/<a /g)).toHaveLength(4)
    expect(menu).toContain('규칙 검수')
    expect(menu).toContain('규칙 조회')
    expect(menu).not.toContain(label)
    expect(html).toContain('>규칙 조회</h1>')
    expect(html.match(/aria-current="location"/g)).toHaveLength(1)
    expect(
      html.match(/<a [^>]*aria-current="location"[^>]*>[^<]*/)?.[0],
    ).toContain('>' + label)
    expect(html.match(/<a [^>]*aria-current="page"[^>]*>/)?.[0]).toContain(
      'href="' + path + '"',
    )
  })

  it('전체 개정과 재확인 대상, 조례별 현황을 구분한다', () => {
    const client = new QueryClient()
    const finishedAt = new Date().toISOString()
    client.setQueryData(['legal-changes'], {
      lastCheck: {checkedCount: 120, finishedAt, failures: []},
      lastFinishedAt: finishedAt,
      reviewRuleCount: 4,
      changes: [{rules: [{}]}, {rules: [{}, {}]}, {rules: []}],
    })
    client.setQueryData(['parking-requirement-rules'], {uncollected: [{}, {}]})
    client.setQueryData(
      ['regulation-limit-rules'],
      [{provisos: ['단서']}, {provisos: []}],
    )
    client.setQueryData(
      ['building-ordinance-clauses'],
      [
        {verificationStatus: '초안'},
        {verificationStatus: '원문대조'},
        {verificationStatus: '승인'},
      ],
    )
    client.setQueryData(
      ['rule-sets'],
      [
        {type: '대지안의공지', status: '초안', ruleCount: 30},
        {type: '대지안의공지', status: '확인', ruleCount: 12},
        {type: '공개공지', status: '초안', ruleCount: 1},
      ],
    )
    const html = renderRoute('/admin', client)
    expect(html).toContain('초안 묶음 2개 · 확인 1개')
    expect(html).toContain('초안 묶음 1개 · 확인 1개')
    expect(html).toContain('120개')
    expect(html).toContain('3건</dd>')
    expect(html).toContain('재확인할 개정 2건 · 규칙 묶음 4개')
    expect(html).toContain('미수집 지역 2곳')
    expect(html).toContain('초안 1건 · 원문 대조 1건')
    expect(html).toContain('단서가 있는 규칙 1건')
  })

  it('확인 이력이 없으면 0건으로 단정하지 않는다', () => {
    const client = new QueryClient()
    client.setQueryData(['legal-changes'], {
      lastCheck: null,
      lastFinishedAt: null,
      reviewRuleCount: 0,
      changes: [],
    })
    const html = renderRoute('/admin', client)
    expect(html).toContain('확인 이력 없음')
    expect(html).toContain('아직 법령 개정을 확인한 적이 없습니다')
    expect(html).not.toContain('0건')
  })

  it('조회에 실패한 항목만 재시도하고 다른 도구는 계속 이용할 수 있다', async () => {
    const client = new QueryClient({
      defaultOptions: {queries: {retryOnMount: false}},
    })
    await expect(
      client.query({
        queryKey: ['legal-changes'],
        queryFn: () => Promise.reject(new Error('조회 실패')),
        retry: false,
      }),
    ).rejects.toThrow('조회 실패')
    client.setQueryData(['parking-requirement-rules'], {uncollected: []})
    const html = renderRoute('/admin', client)
    expect(html).toContain('법령 개정 다시 조회')
    expect(html).toContain('미수집 지역 0곳')
    expect(html).toContain('href="/admin/parking-requirement-rules"')
  })
})
