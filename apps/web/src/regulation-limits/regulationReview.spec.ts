import type {
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimits,
  RegulationZoneLimit,
} from '@archi/types'
import {createElement} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import RegulationReviewTable from '@/regulation-limits/components/RegulationReviewTable'
import {toReviewRows, zoneNames} from './regulationReview'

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
    expect(
      rows.map(({zoningDistrictName, metric}) => [zoningDistrictName, metric]),
    ).toEqual([
      ['제2종일반주거지역', '건폐율'],
      ['준주거지역', '건폐율'],
      ['제2종일반주거지역', '용적률'],
      ['준주거지역', '용적률'],
    ])
  })

  it('지표별 근거 법률은 건폐율 제77조, 용적률 제78조다', () => {
    const [coverage, , floorArea] = toReviewRows(mixed)
    expect(coverage!.law.article).toBe('제77조')
    expect(floorArea!.law.article).toBe('제78조')
  })

  it('시행령과 조례 조문을 구별한다', () => {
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
    expect(rows.map((row) => row.limitPercent)).toEqual([
      '60',
      '70',
      '250',
      '500',
    ])
  })

  it('조례 규칙이 없으면 시행령 상한만 참고값으로 표시한다', () => {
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
    expect(row!.limitPercent).toBe('60')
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
    expect(rows.map(({referenceKind}) => referenceKind)).toEqual([
      '개정전',
      null,
    ])
  })
})

describe('설계 개요', () => {
  it('공통 경고는 한 번만 표시하고 지역별로 두 비율의 조문을 함께 제공한다', () => {
    const html = renderToStaticMarkup(
      createElement(RegulationReviewTable, {data: mixed}),
    )
    expect(html.match(/대지 조건 확인 필요/g)).toHaveLength(1)
    expect(html.match(/법규 기준일/g)).toHaveLength(1)
    const districts = html.split(/<h4[^>]*>/).slice(1)
    expect(districts).toHaveLength(2)
    for (const district of districts) {
      expect(district).toContain('건폐율')
      expect(district).toContain('용적률')
      expect(district).toContain('제77조')
      expect(district).toContain('제78조')
      expect(district).not.toContain('근거 보기')
      const text = district.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
      expect(text).toContain('시행령 제84조 제1항 제4호 원문 제84조제1항제4호')
      expect(text).toContain(
        '김천시 도시계획 조례 제59조 제4호 원문 제59조제4호',
      )
      expect(text).toContain('시행령 제85조 제1항 제4호 원문 제85조제1항제4호')
      expect(text).toContain(
        '김천시 도시계획 조례 제64조 제1항 제4호 원문 제64조제1항제4호',
      )
      expect(district.match(/원문 제/g)).toHaveLength(4)
    }
  })

  it('발췌문이 비어도 조문 링크와 시행본을 남기고 원문 확인을 안내한다', () => {
    const data = structuredClone(mixed)
    data.metrics[0]!.zones[0]!.basis[1]!.sourceText = '  '
    const html = renderToStaticMarkup(
      createElement(RegulationReviewTable, {data}),
    )
    expect(html).toContain('/제59조"')
    expect(html).toContain('발췌문이 없어 원문 확인이 필요합니다.')
    expect(html).toContain('시행일 2026-02-26')
    expect(html).toContain('href="https://example.test"')
  })

  it('대지 전체의 검토가 필요하면 지역 한도만 참고값으로 표시한다', () => {
    for (const row of toReviewRows(mixed)) {
      expect(row).toMatchObject({
        status: 'NEEDS_REVIEW',
        isReferenceOnly: true,
        maxAreaSqm: null,
      })
    }
  })

  it('한 지표만 확정됐으면 해당 지표만 대지 전체의 한도와 환산 면적을 표시한다', () => {
    const [coverage, floorArea] = toReviewRows({
      ...mixed,
      metrics: [
        {
          ...mixed.metrics[0]!,
          zones: [mixed.metrics[0]!.zones[0]!],
          status: 'CONFIRMED',
          limitPercent: '60',
          maxAreaSqm: '3516.66',
        },
        {...mixed.metrics[1]!, zones: [mixed.metrics[1]!.zones[0]!]},
      ],
    })
    expect(coverage).toMatchObject({
      limitPercent: '60',
      isReferenceOnly: false,
      maxAreaSqm: '3516.66',
    })
    expect(floorArea).toMatchObject({
      limitPercent: '250',
      isReferenceOnly: true,
      maxAreaSqm: null,
    })
  })

  it('지역지구는 용도지역 이름을 모은다', () => {
    expect(zoneNames(mixed)).toEqual(['제2종일반주거지역', '준주거지역'])
  })
})
