import type {RuleRow} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import RuleRowEvidence from './components/RuleRowEvidence'
import RuleListPage from './RuleListPage'
import {filterRuleRows} from './ruleRowFilters'

const row: RuleRow = {
  id: '1',
  ruleSetId: '10',
  jurisdiction: '예시도 예시시',
  authorityLevel: '조례',
  category: '건축선',
  uses: ['공장', '창고시설'],
  excludedUses: [],
  zones: [],
  excludedZones: ['준공업지역'],
  conditions: ['해당 용도 바닥면적 합계 500㎡ 이상'],
  values: ['3m 이상', '건축물의 각 부분까지'],
  notes: ['출입구가 있는 면에만 적용'],
  sourceTitle: '예시시 건축 조례',
  sourceArticle: '별표 4',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1',
  sourceText: '가. 공장 3미터 이상',
  promulgationNo: '1234',
  effectiveFrom: '2025-12-26',
  effectiveTo: null,
  verificationStatus: '초안',
  revisionNote: null,
}
const revised: RuleRow = {
  ...row,
  id: '2',
  jurisdiction: '다른시',
  uses: [],
  category: '인접 대지경계선',
  verificationStatus: '원문대조',
  revisionNote: '조문이 달라졌습니다.',
}
const rows = [row, revised]

const render = (kind: 'setback' | 'buildingUse', data: RuleRow[]) => {
  const client = new QueryClient()
  const type = kind === 'setback' ? '대지안의공지' : '건물용도'
  client.setQueryData(['rules', type], data)
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <RuleListPage kind={kind} />
    </QueryClientProvider>,
  )
}

describe('규칙 목록', () => {
  it('같은 필터는 하나라도, 다른 필터는 모두 맞아야 한다', () => {
    expect(filterRuleRows(rows, {})).toEqual(rows)
    expect(filterRuleRows(rows, {uses: ['공장', '주택']})).toEqual([row])
    expect(
      filterRuleRows(rows, {uses: ['공장'], category: ['인접 대지경계선']}),
    ).toEqual([])
    expect(filterRuleRows(rows, {jurisdiction: []})).toEqual(rows)
    expect(filterRuleRows(rows, {onlyRevised: true})).toEqual([revised])
  })

  it('대상과 기준을 보여 주고 용도를 가리지 않는 기준과 바뀐 조문을 구분한다', () => {
    const html = render('setback', rows)
    for (const text of [
      '예시도 예시시',
      '공장, 창고시설',
      '제외 지역: 준공업지역',
      '3m 이상',
      '모든 용도',
      '조문 변경',
    ]) {
      expect(html).toContain(text)
    }
    expect(html).not.toContain('가. 공장 3미터 이상')
  })

  it('건물 용도는 지자체 대신 용도지역을 적고 조례 기준이 없음을 알린다', () => {
    const use = {...row, jurisdiction: '전국', zones: ['자연녹지지역']}
    const html = render('buildingUse', [use])
    expect(html).toContain('자연녹지지역')
    expect(html).toContain('아직 규칙으로 옮기지 않았으므로')
  })

  it('근거 패널에서 규칙의 값과 원문, 바뀐 조문 안내를 함께 보여 준다', () => {
    const html = renderToStaticMarkup(<RuleRowEvidence row={revised} />)
    for (const text of [
      '출입구가 있는 면에만 적용',
      '공포번호 1234',
      '가. 공장 3미터 이상',
      '조문이 달라졌습니다.',
    ]) {
      expect(html).toContain(text)
    }
  })
})
