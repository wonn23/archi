import type {RegulationLimitRuleRow} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {RegulationLimitEvidence} from '@/regulation-limits/components/RegulationLimitRuleDrawer'
import RegulationLimitRulesPage from './RegulationLimitRulesPage'
import {filterRules, initialRuleFilters} from './ruleFilters'

const ordinance: RegulationLimitRuleRow = {
  id: '1',
  jurisdiction: '예시시',
  zoningDistrict: '일반상업지역',
  authorityLevel: '조례',
  metric: '용적률',
  maxPercent: '700.5',
  minPercent: null,
  conditionNote: '(특정 구역(중심지) 제외)',
  provisos: [
    {
      kind: '한도변경',
      condition: '정비구역',
      maxPercent: '800',
      sourceText: '정비구역은 800퍼센트 이하',
    },
    {
      kind: '적용제외',
      condition: '별도 계획 구역',
      maxPercent: null,
      sourceText: '별도 계획 구역은 제외한다.',
    },
  ],
  sourceTitle: '예시시 도시계획 조례',
  sourceArticle: '제10조제2항제3호',
  sourceText:
    '② 다음 기준을 따른다. 1. 일반상업지역 2. 정비구역은 800퍼센트 이하',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=123',
  effectiveFrom: '2025-01-01',
  effectiveTo: '2025-12-31',
  verificationStatus: '원문대조',
}
const decree: RegulationLimitRuleRow = {
  ...ordinance,
  id: '2',
  jurisdiction: '전국',
  authorityLevel: '시행령',
  minPercent: '0',
  conditionNote: null,
  provisos: [],
  effectiveTo: null,
  sourceTitle: '예시법 시행령',
  sourceText: '시행령 발췌문',
  sourceUrl: '',
}
const conditional: RegulationLimitRuleRow = {
  ...ordinance,
  id: '3',
  metric: '건폐율',
  zoningDistrict: '준주거지역',
  provisos: [],
}
const rules = [ordinance, decree, conditional]
const key = ['regulation-limit-rules']
const renderPage = (client: QueryClient) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <RegulationLimitRulesPage />
    </QueryClientProvider>,
  )
const renderEvidence = (rule: RegulationLimitRuleRow) =>
  renderToStaticMarkup(<RegulationLimitEvidence rule={rule} />)

describe('건폐율·용적률 규칙 목록', () => {
  it('지자체와 용도지역은 복수 선택하고 항목·구분은 함께 적용한다', () => {
    const selected = {
      ...initialRuleFilters,
      jurisdictions: ['예시시', '전국'],
      districts: ['일반상업지역', '준주거지역'],
    }
    expect(filterRules(rules, selected)).toEqual(rules)
    expect(
      filterRules(rules, {...selected, authority: '조례', metric: '용적률'}),
    ).toEqual([ordinance])
    expect(
      filterRules(rules, {...selected, districts: ['준주거지역']}),
    ).toEqual([conditional])
    expect(
      filterRules(rules, {
        ...selected,
        jurisdictions: ['전국'],
        metric: '건폐율',
      }),
    ).toEqual([])
  })

  it('단서만 선택하면 적용 조건만 있는 규칙은 제외하고 단서가 여러 개인 규칙은 한 번만 센다', () => {
    expect(
      filterRules(rules, {...initialRuleFilters, onlyProvisos: true}),
    ).toEqual([ordinance])
  })

  it('행에서 상·하한과 단서 건수를 구분하고 원문은 패널에서만 보여 준다', () => {
    const client = new QueryClient()
    client.setQueryData(key, rules)
    const html = renderPage(client)
    for (const text of [
      '700.5%',
      '>0%<',
      '단서 2건',
      '조건 있음',
      '제10조 제2항 제3호',
      '근거 보기',
    ]) {
      expect(html).toContain(text)
    }
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(3)
    expect(html).not.toContain('시행령 발췌문')
    expect(html).not.toContain('정비구역은 800퍼센트 이하')
  })

  it('기존 목록을 갱신하지 못하면 이전 자료임을 알리고 재조회를 제공한다', async () => {
    const client = new QueryClient({
      defaultOptions: {queries: {refetchOnMount: false}},
    })
    client.setQueryData(key, rules)
    await expect(
      client.query({
        queryKey: key,
        queryFn: () => Promise.reject(new Error('조회 실패')),
        retry: false,
        staleTime: 0,
      }),
    ).rejects.toThrow('조회 실패')
    const html = renderPage(client)
    expect(html).toContain('이전 목록')
    expect(html).toContain('다시 조회')
    expect(html).toContain('근거 보기')
  })
})

describe('조례 근거 대조', () => {
  it('저장한 시행본의 공식 링크와 조건, 검증 상태, 원문과 단서 순서를 유지한다', () => {
    const html = renderEvidence(ordinance)
    for (const text of [
      '예시시 도시계획 조례 제10조 제2항 제3호',
      ordinance.sourceUrl,
      '시행일 2025-01-01',
      '종료일 2025-12-31',
      '원문 대조',
      '특정 구역(중심지) 제외',
      '정비구역이면 800%까지',
      '별도 계획 구역은 제외한다.',
      '직접 확인',
    ]) {
      expect(html).toContain(text)
    }
    expect(html.indexOf('1. 한도 변경')).toBeLessThan(
      html.indexOf('2. 적용 제외'),
    )
    expect(html.match(/정비구역은 800퍼센트 이하/g)).toHaveLength(1)
    expect(html).not.toContain('적합')
  })

  it('위임 하한 0%를 보존하고 별도 단서가 없는 경우와 미등록 원문을 구분한다', () => {
    const html = renderEvidence({...decree, sourceText: ''})
    expect(html).toContain('>0%<')
    expect(html).toContain('저장된 발췌문이 없습니다.')
    expect(html).toContain('https://www.law.go.kr/법령/')
    expect(html).not.toContain('종료일')
    expect(renderEvidence(conditional)).not.toContain('단서 0건')
  })

  it('별표는 고정폭 영역에서 키보드로 스크롤할 수 있다', () => {
    const html = renderEvidence({...decree, sourceText: '┌──┐\n│ 가 │\n└──┘'})
    expect(html).toContain('aria-label="법령 별표"')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('law-table')
  })
})
