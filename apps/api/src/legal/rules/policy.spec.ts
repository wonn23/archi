import {describe, it, expect} from 'vitest'
import {phase, reasonsFor, withheld} from './policy'

describe('신규 확정 차단', () => {
  it('시행 전후와 미정 사건을 구분한다', () => {
    expect(phase('2027-01-01', '2026-12-31')).toBe('시행예정')
    expect(phase('2027-01-01', '2026-12-31', '2027-01-01')).toBe('재검수')
    expect(phase('2027-01-01', '2027-01-01')).toBe('재검수')
    expect(phase('2027-01-01', null)).toBe('시점미정')
  })
  it('용적률 분자를 대체하지 않고 장애 시에는 결과를 숨긴다', () => {
    const reasons = reasonsFor(
      {
        action: '신축',
        asOf: null,
        uses: null,
        zones: ['A'],
        jurisdiction: '5670000',
        siteM2: 1000,
        buildingM2: 600,
        grossM2: 2000,
      },
      [],
    )
    expect(reasons.join()).toContain('용적률 산정 연면적')
    expect(withheld('장애')).toMatchObject({
      comparison: null,
      automaticComparison: false,
      approved: false,
      candidates: [],
    })
  })
})

it.each(['건폐율', '용적률'] as const)(
  '%s 성장관리계획의 개별 결정 미확인을 별도 표시한다',
  (metric) => {
    const reasons = reasonsFor(
      {
        action: '신축',
        asOf: '2026-12-26',
        eventDate: '2026-12-26',
        jurisdiction: '5670000',
        zones: ['계획관리지역'],
        uses: ['주택'],
        siteM2: 1000,
        buildingM2: 400,
        farAreaM2: 1000,
      },
      [
        {
          ruleId: 1,
          sourceId: 1,
          revision: 1,
          metric,
          zone: '계획관리지역',
          status: '검수대기',
          engine: '시험',
          condition: '성장관리계획구역',
          grounds: [],
        },
      ],
    )
    expect(reasons.join()).toContain('개별 결정')
    expect(reasons.join()).toContain('완화 적용을 보류')
  },
)
