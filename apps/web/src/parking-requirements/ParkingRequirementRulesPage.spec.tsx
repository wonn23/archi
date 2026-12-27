import type {
  ParkingRequirementRuleRow,
  ParkingRequirementRules,
} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {ParkingRequirementEvidence} from '@/parking-requirements/components/ParkingRequirementEvidence'
import ParkingRequirementRulesPage from './ParkingRequirementRulesPage'
import {filterParkingRules} from './parkingRuleFilters'

const ordinance: ParkingRequirementRuleRow = {
  id: '1',
  jurisdiction: '예시시',
  authorityLevel: '조례',
  region: '동지역',
  uses: ['판매시설', '운동시설'],
  excludedUses: ['골프장'],
  facilityText: '2. 운동시설 등(골프장은 제외한다.)',
  criteriaText: '가. 시설면적 기준\n나. 별도 협의',
  sourceTitle: '예시시 주차장 조례',
  sourceArticle: '제17조제1항, 별표 6 제2호',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=123',
  promulgationNo: '3021',
  effectiveFrom: '2025-01-01',
  effectiveTo: '2025-12-31',
  verificationStatus: '원문대조',
}
const decree: ParkingRequirementRuleRow = {
  ...ordinance,
  id: '2',
  jurisdiction: '전국',
  authorityLevel: '시행령',
  region: '전체',
  uses: ['위락시설'],
  excludedUses: [],
  sourceTitle: '예시법 시행령',
  sourceArticle: '제6조제1항, 별표 1 제1호',
  sourceUrl: '',
  facilityText: '1. 위락시설',
  criteriaText: '시설면적 기준',
  effectiveTo: null,
  verificationStatus: '초안',
}
const rules = [ordinance, decree]
const page = (data: ParkingRequirementRules) => {
  const client = new QueryClient()
  client.setQueryData(['parking-requirement-rules'], data)
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <ParkingRequirementRulesPage />
    </QueryClientProvider>,
  )
}
const evidence = (rule: ParkingRequirementRuleRow) =>
  renderToStaticMarkup(<ParkingRequirementEvidence rule={rule} />)

describe('주차장 조례 목록', () => {
  it('복수 용도와 구역을 함께 필터링하고 등록된 전체 구역과 필터 해제를 구별한다', () => {
    expect(filterParkingRules(rules, {uses: ['운동시설', '위락시설']})).toEqual(
      rules,
    )
    expect(filterParkingRules(rules, {region: ['전체']})).toEqual([decree])
    expect(
      filterParkingRules(rules, {
        region: [],
        jurisdiction: ['예시시', '전국'],
        uses: ['판매시설'],
        verificationStatus: ['원문대조'],
      }),
    ).toEqual([ordinance])
    expect(
      filterParkingRules(rules, {jurisdiction: ['전국'], uses: ['판매시설']}),
    ).toEqual([])
    expect(filterParkingRules(rules, {onlyExclusions: true})).toEqual([
      ordinance,
    ])
    expect(filterParkingRules(rules, {uses: ['골프장']})).toEqual([])
  })
  it('미수집 지역은 기준 목록이 비어 있어도 사유와 원문을 제공한다', () => {
    const html = page({
      rules: [],
      uncollected: [
        {
          jurisdiction: '다른시',
          title: '다른시 주차장 조례',
          sourceUrl: ordinance.sourceUrl,
          reason: '설치기준 미확인',
        },
      ],
    })
    for (const text of [
      '설치기준 미수집 1곳',
      '다른시 주차장 조례',
      ordinance.sourceUrl,
      '설치기준 미확인',
      '등록된 설치기준이 없습니다.',
    ])
      expect(html).toContain(text)
  })
  it('조례는 그 시행본의 조와 별표로, 시행령은 법령으로 연결한다', () => {
    const html = page({rules, uncollected: []})
    for (const text of [
      'ordinSeq=123&amp;joNo=0017&amp;docType=JO',
      '/api/ordinance-annexes/page?',
      '/법령/',
      '제17조 제1항 별표 6 제2호',
      '제외 용도 1개',
      '원문 대조',
      '2025-12-31 종료',
    ])
      expect(html).toContain(text)
    expect(html.match(/aria-haspopup="dialog"/g)).toHaveLength(2)
    expect(html).not.toContain(ordinance.facilityText)
    expect(html).not.toContain('미수집')
  })
})

describe('주차장 조례 근거 대조', () => {
  it('등록 용도와 제외 용도를 구별하고 저장된 별표 두 칸의 원문과 시행본을 유지한다', () => {
    const html = evidence(ordinance)
    for (const text of [
      '판매시설, 운동시설',
      '골프장',
      '시설물 원문',
      '설치기준 원문',
      ordinance.facilityText,
      ordinance.criteriaText,
      ordinance.sourceUrl,
      '공포번호 3021',
      '종료일 2025-12-31',
    ])
      expect(html).toContain(text)
    expect(html).not.toContain('적합')
  })
  it('긴 별표는 키보드로 스크롤할 수 있고 없는 기준은 원문 누락으로 표시한다', () => {
    const html = evidence({
      ...decree,
      criteriaText: '┌──┐\n│ 가 │\n└──┘',
      facilityText: '',
    })
    for (const text of [
      '법령 별표',
      'tabindex="0"',
      '등록된 제외 용도 없음',
      '저장된 발췌문이 없습니다.',
      '/법령/',
    ])
      expect(html).toContain(text)
    expect(html).not.toContain('종료일')
  })
})
