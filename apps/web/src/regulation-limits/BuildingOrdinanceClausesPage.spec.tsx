import type {BuildingOrdinanceClauseRow} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {BuildingOrdinanceEvidence} from '@/regulation-limits/components/BuildingOrdinanceClauseDrawer'
import BuildingOrdinanceClausesPage from './BuildingOrdinanceClausesPage'
import {filterClauses, matchesClauseOption} from './clauseFilters'

const clause: BuildingOrdinanceClauseRow = {
  id: '1',
  jurisdiction: '예시시',
  ordinanceTitle: '예시시 건축 조례',
  promulgationNo: '1234',
  effectiveFrom: '2025-01-01',
  effectiveTo: '2025-12-31',
  article: '제39조제1항제2호',
  kind: '조건부한도',
  metric: '정북일조이격',
  delegatedBy: ['예시법 시행령 제86조제1항', '별도 지침'],
  citesRepealedProvision: true,
  scope: {zones: ['일반주거지역']},
  condition: {
    all: [
      {fact: 'BUILDING_HEIGHT_M', op: 'LTE', value: '8'},
      {manual: '예외 구역 확인'},
    ],
  },
  effect: {minDistanceM: '1.5'},
  obligation: '필수',
  sourceText: '① 이격 기준을 적용한다. 1. 첫 번째 기준 2. 두 번째 기준',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=123',
  verificationStatus: '원문대조',
  extractedBy: 'AI',
  note: '이전 조문과 비교 필요',
}
const draft: BuildingOrdinanceClauseRow = {
  ...clause,
  id: '2',
  jurisdiction: '다른시',
  kind: '미구조화',
  metric: '높이완화',
  verificationStatus: '초안',
  obligation: '재량',
  extractedBy: '수동',
  scope: null,
  condition: null,
  effect: null,
  effectiveTo: null,
  citesRepealedProvision: false,
  delegatedBy: [],
  sourceUrl: '',
  note: null,
}
const clauses = [clause, draft]
const renderPage = (data: BuildingOrdinanceClauseRow[]) => {
  const client = new QueryClient()
  client.setQueryData(['building-ordinance-clauses'], data)
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <BuildingOrdinanceClausesPage />
    </QueryClientProvider>,
  )
}
const evidence = (row: BuildingOrdinanceClauseRow) =>
  renderToStaticMarkup(<BuildingOrdinanceEvidence clause={row} />)

describe('일조·높이 조례 목록', () => {
  it('같은 필터의 선택값은 하나라도 맞고 다른 필터는 모두 맞아야 한다', () => {
    const selected = {
      jurisdiction: ['예시시', '다른시'],
      metric: ['정북일조이격', '높이완화'],
      verificationStatus: [],
    }
    expect(filterClauses(clauses, selected)).toEqual(clauses)
    expect(filterClauses(clauses, {...selected, onlyRepealed: true})).toEqual([
      clause,
    ])
    expect(
      filterClauses(clauses, {
        ...selected,
        verificationStatus: ['초안'],
        onlyRepealed: true,
      }),
    ).toEqual([])
    expect(filterClauses(clauses, {kind: ['미구조화']})).toEqual([draft])
    expect(
      filterClauses(clauses, {obligation: ['필수'], extractedBy: ['수동']}),
    ).toEqual([])
    expect(
      filterClauses(clauses, {jurisdiction: ['예시시'], metric: ['높이완화']}),
    ).toEqual([])
  })

  it('띄어쓰기와 영문 대소문자에 관계없이 필터 선택지를 검색한다', () => {
    expect(matchesClauseOption('정북 일조', {value: '정북일조이격'})).toBe(true)
    expect(matchesClauseOption('예시도예시시', {value: '예시도 예시시'})).toBe(
      true,
    )
    expect(matchesClauseOption('ai', {value: 'AI'})).toBe(true)
    expect(matchesClauseOption('높이', {value: '정북일조이격'})).toBe(false)
  })

  it('공포번호가 포함된 조문 링크와 패널 버튼을 구분하고 목록에는 발췌문을 노출하지 않는다', () => {
    const html = renderPage(clauses)
    for (const text of [
      '정북 일조 이격',
      '조건부 한도',
      '초안',
      '원문 대조',
      '제39조 제1항 제2호',
      '/(1234)/제39조',
    ]) {
      expect(html).toContain(text)
    }
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(2)
    expect(html.match(/삭제 조문 인용</g)).toHaveLength(1)
    expect(html).not.toContain('이격 기준을 적용한다')
    expect(html).not.toContain('원본 JSON')
  })

  it('등록된 조문이 없으면 조회 오류와 구별해 안내한다', () => {
    const html = renderPage([])
    expect(html).toContain('등록된 조문이 없습니다.')
    expect(html).not.toContain('조회 실패')
  })
})

describe('일조·높이 조례 근거 대조', () => {
  it('구조화된 값과 원본을 조문보다 먼저 보여 주고 위임 근거와 비고를 보존한다', () => {
    const html = evidence(clause)
    for (const text of [
      '삭제된 조문을 인용합니다.',
      '용도지역: 일반주거지역',
      '건축물 높이(m) ≤ 8',
      '예외 구역 확인 (직접 확인)',
      '인접대지경계선까지 1.5m 이상',
      '원본 JSON 보기',
      'BUILDING_HEIGHT_M',
      '공포번호 1234',
      '시행일 2025-01-01',
      '종료일 2025-12-31',
      clause.sourceUrl,
      '이격 기준을 적용한다',
      '예시법 시행령 제86조 제1항',
      '/제86조',
      '별도 지침',
      '이전 조문과 비교 필요',
    ]) {
      expect(html).toContain(text)
    }
    expect(html.indexOf('원본 JSON 보기')).toBeLessThan(
      html.indexOf('근거 조문 발췌'),
    )
    expect(html).not.toContain('적합')
  })

  it('미구조화 조문은 원문 확인을 안내하고 누락된 정보를 추정하지 않는다', () => {
    const html = evidence(draft)
    expect(html).toContain('구조화된 값이 없습니다.')
    expect(html).toContain('등록된 위임 근거가 없습니다.')
    expect(html).toContain('/(1234)/제39조')
    expect(html).toContain('이격 기준을 적용한다')
    expect(html).not.toContain('종료일')
    expect(html).not.toContain('삭제된 조문')
    expect(html).not.toContain('원본 JSON')
  })
})
