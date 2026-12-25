import type {
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationZoneLimit,
} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {metricLimitText, toReviewRows, zoneNames} from './regulationReview'

const basis = (
  authorityLevel: RegulationLimitBasis['authorityLevel'],
  sourceArticle: string,
  maxPercent: string,
  verificationStatus: RegulationLimitBasis['verificationStatus'] = '원문대조',
): RegulationLimitBasis => ({
  ruleId: `${authorityLevel}-${sourceArticle}`,
  authorityLevel,
  jurisdiction: authorityLevel === '시행령' ? '전국' : '경상북도 김천시',
  sourceTitle: authorityLevel === '시행령' ? '시행령' : '김천시 도시계획 조례',
  sourceArticle,
  sourceUrl: 'https://example.test',
  sourceText: `원문 ${sourceArticle}`,
  effectiveFrom: '2026-02-26',
  maxPercent,
  minPercent: null,
  provisos: [],
  verificationStatus,
  revision: {
    result: '변경없음',
    effectiveFrom: '2026-02-26',
    sourceUrl: 'https://example.test',
    changes: [],
  },
})

const zone = (
  zoningDistrictName: string,
  limitPercent: string | null,
  bases: RegulationLimitBasis[],
  overrides: Partial<RegulationZoneLimit> = {},
): RegulationZoneLimit => ({
  zoningDistrictName,
  status: 'CONFIRMED',
  limitPercent,
  isReferenceOnly: false,
  basis: bases,
  reasons: [],
  ...overrides,
})

// 김천시 통합보건타운 법규검토서: 제2종일반주거지역과 준주거지역이 섞인 대지
const mixed: RegulationLimits = {
  pnu: '4715010500102980003',
  address: '경상북도 김천시 평화동',
  referenceDate: '2026-12-20',
  status: 'NEEDS_REVIEW',
  siteAreaSqm: '5861.1',
  siteAreaSource: '토지대장',
  siteReasons: ['대지가 둘 이상의 용도지역에 걸쳐 있습니다.'],
  mixedZoning: null,
  slivers: [],
  engineVersion: 'test',
  metrics: (
    [
      ['건폐율', '60', '70', '제84조제1항제4호', '제59조제4호'],
      ['용적률', '250', '500', '제85조제1항제4호', '제64조제1항제4호'],
    ] as Array<[RegulationLimitMetric, string, string, string, string]>
  ).map(([metric, second, semi, decree, ordinance]) => ({
    metric,
    status: 'NEEDS_REVIEW' as const,
    limitPercent: null,
    maxAreaSqm: null,
    zones: [
      zone('제2종일반주거지역', second, [
        basis('시행령', decree, second),
        basis('조례', ordinance, second),
      ]),
      zone('준주거지역', semi, [
        basis('시행령', decree, semi),
        basis('조례', ordinance, semi),
      ]),
    ],
  })),
}

describe('toReviewRows', () => {
  it('혼재 대지는 지표마다 용도지역 수만큼 행을 만든다', () => {
    const rows = toReviewRows(mixed)
    expect(rows.map((row) => row.item)).toEqual([
      '제2종일반주거지역에서의 건폐율',
      '준주거지역에서의 건폐율',
      '제2종일반주거지역에서의 용적률',
      '준주거지역에서의 용적률',
    ])
  })

  it('법 열은 지표별 고정 조문(건폐율 제77조, 용적률 제78조)이다', () => {
    const [coverage, , floorArea] = toReviewRows(mixed)
    expect(coverage!.law.article).toBe('제77조')
    expect(floorArea!.law.article).toBe('제78조')
  })

  it('시행령·조례 조문이 단계별 열에 나뉘어 들어간다', () => {
    const [coverage] = toReviewRows(mixed)
    expect(coverage!.decree.map((item) => item.sourceArticle)).toEqual([
      '제84조제1항제4호',
    ])
    expect(coverage!.ordinance.map((item) => item.sourceArticle)).toEqual([
      '제59조제4호',
    ])
  })

  it('수치는 api 문자열을 그대로 쓴다', () => {
    const rows = toReviewRows(mixed)
    expect(rows.map((row) => row.summary)).toEqual([
      '제2종일반주거지역 : 60% 이하',
      '준주거지역 : 70% 이하',
      '제2종일반주거지역 : 250% 이하',
      '준주거지역 : 500% 이하',
    ])
  })

  it('조례 규칙이 없으면 참고값으로 표시하고 조례 열은 비운다', () => {
    const data: RegulationLimits = {
      ...mixed,
      metrics: [
        {
          metric: '건폐율',
          status: 'NEEDS_REVIEW',
          limitPercent: null,
          maxAreaSqm: null,
          zones: [
            zone('제2종일반주거지역', '60', [basis('시행령', '제84조', '60')], {
              status: 'NEEDS_REVIEW',
              isReferenceOnly: true,
            }),
          ],
        },
      ],
    }
    const [row] = toReviewRows(data)
    expect(row!.ordinance).toEqual([])
    expect(row!.isReferenceOnly).toBe(true)
    expect(row!.summary).toBe('제2종일반주거지역 : 60% 이하(참고)')
  })

  it('실무자 승인(승인)이 아닌 규칙이 있으면 승인 전으로 표시한다', () => {
    const [row] = toReviewRows({
      ...mixed,
      metrics: [
        {
          ...mixed.metrics[0]!,
          zones: [
            zone('준주거지역', '70', [
              basis('조례', '제59조제6호', '70', '승인'),
            ]),
            zone('중심상업지역', '90', [basis('조례', '제59조제7호', '90')]),
          ],
        },
      ],
    })
    expect(row!.unapproved).toBe(false)
    expect(
      toReviewRows({...mixed, metrics: [mixed.metrics[0]!]})[0]!.unapproved,
    ).toBe(true)
  })

  it('근거 조문이 바뀐 규칙이 있으면 개정으로 표시한다', () => {
    const item = basis('조례', '제59조제4호', '60')
    const revised = {
      ...item,
      revision: {...item.revision, result: '변경됨' as const},
    }
    const rows = toReviewRows({
      ...mixed,
      metrics: [
        {
          ...mixed.metrics[0]!,
          zones: [zone('가', '60', [revised]), zone('나', '60', [item])],
        },
      ],
    })
    expect(rows.map(({isRevised}) => isRevised)).toEqual([true, false])
  })
})

describe('설계 개요', () => {
  it('혼재 대지의 법정 한도는 용도지역별 값을 나열한다', () => {
    expect(metricLimitText(mixed.metrics[0]!)).toBe(
      '제2종일반주거지역 60% 이하, 준주거지역 70% 이하',
    )
  })

  it('확정된 대지 전체 한도는 N% 이하로 보여 준다', () => {
    expect(metricLimitText({...mixed.metrics[0]!, limitPercent: '60'})).toBe(
      '60% 이하',
    )
  })

  it('지역지구는 용도지역 이름을 모은다', () => {
    expect(zoneNames(mixed)).toEqual(['제2종일반주거지역', '준주거지역'])
  })
})
