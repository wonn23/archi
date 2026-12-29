import type {
  LegalChange,
  LegalChanges,
  LegalChangeArticleText,
  LegalChangeRule,
} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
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
const renderPage = (client: QueryClient) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <LegalChangesPage />
    </QueryClientProvider>,
  )
const page = (data: LegalChanges, articles: LegalChangeArticleText[] = []) => {
  const client = new QueryClient()
  client.setQueryData(['legal-changes'], data, {
    updatedAt: Date.parse(checkedAt),
  })
  client.setQueryData(['legal-changes', change.id], {id: change.id, articles})
  return renderPage(client)
}

describe('운영 화면 법령 개정 이력', () => {
  it('확인한 적이 없을 때는 개정과 재확인 규칙 건수를 단정하지 않는다', () => {
    const html = page({...check, lastCheck: null, lastFinishedAt: null})
    expect(html).toContain('아직 법령 개정을 확인한 적이 없습니다.')
    expect(html).not.toContain('0건')
    expect(html).not.toContain('0개')
    expect(page(check)).toContain('저장된 개정 이력이 없습니다.')
  })

  it('근거가 있는 개정을 먼저 펼치고 규칙 묶음과 전후 조문을 구분한다', () => {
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
    )
    for (const text of [
      '재확인이 필요한 개정',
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
      '그 밖의 변경 조문 1개',
      '그 밖의 조례',
    ])
      expect(html).toContain(text)
    expect(html.indexOf('예시시 도시계획 조례')).toBeLessThan(
      html.indexOf('그 밖의 조례'),
    )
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
    )
    for (const text of [
      '연계변경',
      '별표 2, 별표 3, 별표 4 외 1개',
      '옛 이름 옛 예시시 조례',
      '신설 조문입니다.',
      '삭제된 조문입니다.',
      '법령 별표',
      'tabindex="0"',
    ])
      expect(html).toContain(text)
  })

  it('폐지 예정과 폐지 완료를 구분하고 조문 대조를 요청하지 않는다', () => {
    const abolished = {
      ...change,
      isAbolished: true,
      articles: [],
      rules: [{...rule, result: '폐지됨' as const, changedArticles: []}],
    }
    const html = page({...check, changes: [{...abolished, isUpcoming: true}]})
    expect(html).toContain('폐지 예정입니다.')
    expect(html).toContain('수치와 종료일은 자동으로 바뀌지 않습니다.')
    expect(html).not.toContain('개정 전후 대조')
    expect(page({...check, changes: [abolished]})).toContain('폐지됐습니다.')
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
