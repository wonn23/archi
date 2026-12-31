import type {
  LegalChange,
  LegalChanges,
  LegalChangeArticleText,
  LegalChangeRule,
} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {MemoryRouter, Route, Routes} from 'react-router'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import LegalChangesPage from './LegalChangesPage'

const checkedAt = '2026-02-10T06:00:00Z'
const check: LegalChanges = {
  lastCheck: {
    startedAt: checkedAt,
    finishedAt: checkedAt,
    checkedCount: 12,
    newVersionCount: 1,
    failures: [],
  },
  lastFinishedAt: checkedAt,
  slackFailure: null,
  reviewRuleCount: 0,
  changes: [],
}
const rule: LegalChangeRule = {
  ruleSetId: '17',
  type: '건폐율용적률',
  jurisdiction: '예시시',
  ruleCount: 42,
  sourceArticles: ['예시시 도시계획 조례 제10조'],
  result: '변경됨',
  changedArticles: ['제10조'],
}
const change: LegalChange = {
  id: '1',
  documentName: '예시시 도시계획 조례',
  previousName: null,
  localGovernmentName: '예시시',
  previousEffectiveFrom: '2025-01-01',
  promulgatedDate: '2025-12-20',
  effectiveFrom: '2026-01-01',
  isUpcoming: false,
  isAbolished: false,
  handledRules: [],
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=123',
  detectedAt: checkedAt,
  articles: [{article: '제10조', kind: '수정'}],
  rules: [rule],
}
const renderPage = (client: QueryClient, path = '/admin/legal-changes') =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route
            path='/admin/legal-changes/:id?'
            element={<LegalChangesPage />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )
const page = (
  data: LegalChanges,
  articles: LegalChangeArticleText[] = [],
  path = '/admin/legal-changes',
) => {
  const client = new QueryClient()
  client.setQueryData(['legal-changes'], data, {
    updatedAt: Date.parse(checkedAt),
  })
  client.setQueryData(['legal-changes', change.id], {id: change.id, articles})
  return renderPage(client, path)
}

describe('운영 화면 법령 개정 이력', () => {
  it('확인한 적이 없을 때는 개정과 재확인 규칙 건수를 단정하지 않는다', () => {
    const html = page({...check, lastCheck: null, lastFinishedAt: null})
    expect(html).toContain('아직 법령 개정을 확인한 적이 없습니다.')
    expect(html).not.toContain('0건')
    expect(html).not.toContain('0개')
    expect(page(check)).toContain('저장된 개정 이력이 없습니다.')
  })

  it('한 페이지에 최대 20건을 표시하며 검색과 재확인 조건을 유지한다', () => {
    const changes = Array.from({length: 23}, (_, i) => ({
      ...change,
      documentName: '문서' + (i + 1),
      id: String(i + 1),
      rules: i === 22 ? [rule] : [],
    }))
    const first = page({...check, changes})
    expect(first.match(/id="change-\d+"/g)).toHaveLength(20)
    expect(first.indexOf('문서23')).toBeLessThan(first.indexOf('문서1'))
    expect(first).not.toContain('개정 전후 대조')
    const second = page(
      {...check, changes},
      [],
      '/admin/legal-changes?q=문서&page=2',
    )
    expect(second).toContain('문서22')
    expect(second).not.toContain('문서23')
    expect(second).toContain('page=2')
    const only = page({...check, changes}, [], '/admin/legal-changes?review=1')
    expect(only).toContain('문서23')
    expect(only).not.toContain('문서22')
    expect(
      page({...check, changes}, [], '/admin/legal-changes?q=없는조례'),
    ).toContain('검색 조건에 맞는 개정이 없습니다.')
  })
  it('상세에서는 규칙에 연결된 조문 한 건을 우선 대조한다', () => {
    const html = page(
      {
        ...check,
        reviewRuleCount: 1,
        changes: [
          {...change, id: '2', rules: [], documentName: '그 밖의 조례'},
          change,
        ],
      },
      [
        {
          article: '제1조',
          kind: '추가',
          previousText: null,
          currentText: '별도 참고 조문',
        },
        {
          article: '제10조',
          kind: '수정',
          previousText: '이전 규정 전문',
          currentText: '새 규정 전문',
        },
      ],
      '/admin/legal-changes/1',
    )
    for (const text of [
      '개정 이력으로',
      '예시시 도시계획 조례 제10조',
      '건폐율용적률',
      '42',
      '변경됨',
      '이전 시행일 2025-01-01',
      '공포일 2025-12-20',
      change.sourceUrl,
      '개정 전후 대조',
      '재확인할 규칙 묶음',
      '이전 규정 전문',
      '새 규정 전문',
      '다음 조문',
      '변경 조문 목차',
    ])
      expect(html).toContain(text)
    expect(html).not.toContain('그 밖의 조례')
    expect(html.indexOf('이전 규정 전문')).toBeLessThan(
      html.indexOf('새 규정 전문'),
    )
    expect(html).not.toContain('별도 참고 조문')
    expect(html).not.toContain('적합')
  })

  it('연계 조문만 바뀐 규칙과 바뀐 이름을 알리고 등록된 별표를 키보드로 읽게 한다', () => {
    const html = page(
      {
        ...check,
        changes: [
          {
            ...change,
            previousName: '옛 예시시 조례',
            rules: [
              {
                ...rule,
                result: '연계변경',
                sourceArticles: ['별표 2', '별표 3', '별표 4', '별표 5'],
              },
            ],
          },
        ],
        reviewRuleCount: 1,
      },
      [
        {
          article: '별표 1',
          kind: '추가',
          previousText: null,
          currentText: '┌──┐\n│ 가 │\n└──┘',
        },
        {
          article: '제4조',
          kind: '삭제',
          previousText: '옛 규정',
          currentText: null,
        },
      ],
      '/admin/legal-changes/1',
    )
    for (const text of [
      '연계변경',
      '별표 2, 별표 3, 별표 4 외 1개',
      '옛 이름 옛 예시시 조례',
      '신설 조문입니다.',

      '법령 별표',
      'tabindex="0"',
    ])
      expect(html).toContain(text)
  })

  it('주소의 조문 선택과 없는 문서의 복귀 경로를 지원한다', () => {
    const html = page(
      {...check, changes: [change]},
      [
        {
          article: '제1조',
          kind: '추가',
          previousText: null,
          currentText: '추가 본문',
        },
        {
          article: '제4조',
          kind: '삭제',
          previousText: '옛 규정',
          currentText: null,
        },
      ],
      '/admin/legal-changes/1?article=제4조',
    )
    expect(html).toContain('삭제된 조문입니다.')
    expect(html).not.toContain('추가 본문')
    expect(page(check, [], '/admin/legal-changes/999')).toContain(
      '해당 개정 이력을 찾을 수 없습니다.',
    )
  })
  it('폐지 예정과 폐지 완료를 구분하고 조문 대조를 요청하지 않는다', () => {
    const abolished = {
      ...change,
      isAbolished: true,
      articles: [],
      rules: [{...rule, result: '폐지됨' as const, changedArticles: []}],
    }
    const html = page(
      {...check, changes: [{...abolished, isUpcoming: true}]},
      [],
      '/admin/legal-changes/1',
    )
    expect(html).toContain('폐지 예정입니다.')
    expect(html).toContain('수치와 종료일은 자동으로 바뀌지 않습니다.')
    expect(html).not.toContain('개정 전후 대조')
    expect(
      page({...check, changes: [abolished]}, [], '/admin/legal-changes/1'),
    ).toContain('폐지됐습니다.')
  })

  it('확인에 실패한 대상과 알림 실패를 누락하지 않는다', () => {
    const html = page({
      ...check,
      lastCheck: {
        ...check.lastCheck!,
        failures: [{target: '예시군 조례', reason: '연결 지연'}],
      },
      slackFailure: '전송 오류',
    })
    for (const text of [
      '확인하지 못한 법령·조례가 1건',
      '예시군 조례',
      '연결 지연',
      '전송 오류',
    ])
      expect(html).toContain(text)
  })

  it('조회 실패 시 재시도 버튼을 제공하고 갱신 실패 시 이전 이력을 유지한다', async () => {
    const client = new QueryClient({
      defaultOptions: {queries: {retryOnMount: false, refetchOnMount: false}},
    })
    const fail = () =>
      client.query({
        queryKey: ['legal-changes'],
        queryFn: () => Promise.reject(new Error('조회 실패')),
        retry: false,
        staleTime: 0,
      })
    await expect(fail()).rejects.toThrow('조회 실패')
    expect(renderPage(client)).toContain('법령 개정 조회 실패')
    client.setQueryData(['legal-changes'], {...check, changes: [change]})
    await expect(fail()).rejects.toThrow('조회 실패')
    const html = renderPage(client)
    expect(html).toContain('이전 목록')
    expect(html).toContain('다시 조회')
    expect(html).toContain(change.documentName)
  })
})
