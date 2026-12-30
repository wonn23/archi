import type {
  AreaGeometry,
  ParcelZonings,
  RegulationLimitMetric,
} from '@archi/types'
import Decimal from 'decimal.js'
import {describe, expect, it} from 'vitest'
import {NOT_LINKED} from '@/law/utils/provision-revision'
import {REGULATION_LIMIT_RULE_SEEDS} from './seed/regulation-limit-rules'
import {computeRegulationLimits} from './utils/compute-regulation-limits'
import {
  MIXED_ZONING_BASIS,
  toMixedZoning,
  zoningMismatchReason,
  type ZoneLimitLookup,
} from './utils/mixed-zoning'
import type {RegulationLimitRuleData} from './utils/rules'
import type {SiteContext} from './utils/site-context'
import {zoningParts, type ParcelZoningParts} from './utils/zoning-parts'

/** 용도지역별 한도 대역(%). 법 기준이 아니라 계산 검증용 값이다. */
const LIMITS: Record<string, Record<RegulationLimitMetric, string>> = {
  제2종일반주거지역: {건폐율: '60', 용적률: '250'},
  준주거지역: {건폐율: '70', 용적률: '400'},
  일반상업지역: {건폐율: '80', 용적률: '1000'},
  자연녹지지역: {건폐율: '20', 용적률: '100'},
}
const limitOf: ZoneLimitLookup = (metric, name) => ({
  limitPercent: LIMITS[name]?.[metric] ?? null,
  isReferenceOnly: false,
})

/** 도형 면적이 곧 부분 면적이 되도록 대장 면적을 도형 면적 합과 같게 둔다. */
const geometry = (parts: Array<[string, string]>): ParcelZoningParts => {
  const decimals = parts.map(([zoningDistrictName, area]) => ({
    zoningDistrictName,
    geometryAreaSqm: new Decimal(area),
  }))
  const total = decimals.reduce(
    (sum, p) => sum.plus(p.geometryAreaSqm),
    new Decimal(0),
  )
  return {
    parcelAreaSqm: total,
    parts: decimals,
    slivers: [],
    coveredAreaSqm: total,
  }
}
const mixed = (parts: Array<[string, string]>, lookup = limitOf) => {
  const input = geometry(parts)
  return toMixedZoning({
    geometry: input,
    registerAreaSqm: input.parcelAreaSqm.toString(),
    limitOf: lookup,
  })!
}

describe('toMixedZoning 적용 방식(법 제84조, 영 제94조)', () => {
  it('용도지역이 하나면 null이다', () => {
    const input = geometry([['제2종일반주거지역', '1000']])
    expect(
      toMixedZoning({geometry: input, registerAreaSqm: '1000', limitOf}),
    ).toBeNull()
  })

  it.each(['330', '330.01', '660', '660.01'])(
    '최소 부분 %s㎡에서도 적용 방식과 합계는 제공하지 않는다',
    (area) => {
      const result = mixed([
        ['일반상업지역', new Decimal(2000).minus(area).toString()],
        ['준주거지역', area],
      ])
      expect(result.smallestPart?.areaSqm).toBe(area)
      expect(result.reasons.join()).toContain('띠 모양')
      expect(result).not.toHaveProperty('method')
      expect(result).not.toHaveProperty('weightedAverage')
      expect(result.parts[0]!.limits[0]).toEqual({
        metric: '건폐율',
        limitPercent: '80',
        isReferenceOnly: true,
      })
    },
  )
  it('표시 반올림 전에 추정 최소 부분을 고른다', () => {
    const result = mixed([
      ['준주거지역', '1339.993'],
      ['일반상업지역', '330.004'],
      ['제2종일반주거지역', '330.003'],
    ])
    expect(result.smallestPart?.areaSqm).toBe('330.003')
    expect(result.parts).toEqual(
      expect.arrayContaining(
        ['330.003', '330.004'].map((areaSqm) =>
          expect.objectContaining({areaSqm, geometryAreaSqm: areaSqm}),
        ),
      ),
    )
    expect(result.smallestPart?.zoningDistrictName).toBe('제2종일반주거지역')
    expect(result.parts.map((p) => p.ratioPercent)).toEqual([
      '67',
      '16.5',
      '16.5',
    ])
  })
  it('상한 누락 사유를 남긴다', () => {
    expect(
      mixed([
        ['미분류', '300'],
        ['준주거지역', '700'],
      ]).reasons.join(),
    ).toContain('미분류의 건폐율')
  })
  it('부분 면적은 교차 면적 비율 × 토지대장 면적이고, 도형·대장 면적 차이(%)를 준다', () => {
    const result = toMixedZoning({
      geometry: geometry([
        ['준주거지역', '800'],
        ['제2종일반주거지역', '200'],
      ]),
      registerAreaSqm: '1100',
      limitOf,
    })!
    expect(result.parts.map((part) => part.areaSqm)).toEqual(['880', '220'])
    expect(result.areaDiffPercent).toBe('-9.09')
    expect(result.reasons.join('\n')).toContain(
      '토지대장 면적(1100㎡)이 -9.09% 차이',
    )
  })

  it('입력한 대지면적이 있으면 용도지역 비율로 나누고, 도형과의 차이는 토지대장 면적으로 본다', () => {
    const input = {
      geometry: geometry([
        ['준주거지역', '700'],
        ['제2종일반주거지역', '300'],
      ]),
      registerAreaSqm: '1000',
      limitOf,
    }
    const registered = toMixedZoning(input)!
    const entered = toMixedZoning({...input, enteredAreaSqm: '2000'})!
    expect(entered.parts.map((part) => part.areaSqm)).toEqual(['1400', '600'])
    expect(entered).toMatchObject({
      siteAreaSqm: '2000',
      registerAreaSqm: '1000',
      areaDiffPercent: '0',
    })
    expect(entered.reasons.join()).toContain('입력한 대지면적(2000㎡)')
    expect(registered.reasons.join()).not.toContain('입력한 대지면적')

    const smaller = toMixedZoning({...input, enteredAreaSqm: '500'})!
    expect(smaller.smallestPart?.areaSqm).toBe('150')
  })

  it('면적 차이가 5% 미만이면 차이를 사유로 적지 않는다', () => {
    const result = toMixedZoning({
      geometry: geometry([
        ['준주거지역', '800'],
        ['제2종일반주거지역', '200'],
      ]),
      registerAreaSqm: '1040',
      limitOf,
    })!
    expect(result.areaDiffPercent).toBe('-3.85')
    expect(result.reasons.join('\n')).not.toContain('차이 납니다')
  })

  it('어느 용도지역에도 속하지 않는 부분이 1%를 넘으면 사유로 적는다', () => {
    const input = geometry([
      ['준주거지역', '800'],
      ['제2종일반주거지역', '180'],
    ])
    const result = toMixedZoning({
      geometry: {...input, parcelAreaSqm: new Decimal(1000)},
      registerAreaSqm: '1000',
      limitOf,
    })!
    expect(result.unassignedPercent).toBe('2')
    expect(result.reasons.join('\n')).toContain(
      '2%가 어느 용도지역 도형에도 속하지 않습니다',
    )
  })

  it.each([
    ['비면', '980', '2', '0'],
    ['겹치면', '960', '4', '2'],
    ['비고 겹친 면적이 같아도', '930', '7', '5'],
  ])(
    '용도지역이 1%% 넘게 %s 최소 부분을 비운다',
    (_, coveredAreaSqm, unassignedPercent, overlapPercent) => {
      const result = toMixedZoning({
        geometry: {
          ...geometry([
            ['준주거지역', '800'],
            ['제2종일반주거지역', '180'],
          ]),
          parcelAreaSqm: new Decimal(1000),
          coveredAreaSqm: new Decimal(coveredAreaSqm),
        },
        registerAreaSqm: '1000',
        limitOf,
      })!
      expect(result.unassignedPercent).toBe(unassignedPercent)
      expect(result.overlapPercent).toBe(overlapPercent)
      expect(result.smallestPart).toBeNull()
    },
  )

  it('빈 면적이 1% 이하이면 오차로 보고 최소 부분을 표시한다', () => {
    const result = toMixedZoning({
      geometry: {
        ...geometry([
          ['준주거지역', '790'],
          ['제2종일반주거지역', '200'],
        ]),
        parcelAreaSqm: new Decimal(1000),
      },
      registerAreaSqm: '1000',
      limitOf: (metric) => ({
        limitPercent: metric === '건폐율' ? '60' : '200',
        isReferenceOnly: false,
      }),
    })!
    expect(result.unassignedPercent).toBe('1')
    expect(result.smallestPart?.areaSqm).toBe('200')
  })

  it('토지대장 면적이 없으면 도형 면적으로 판정하고 환산 면적은 비운다', () => {
    const result = toMixedZoning({
      geometry: geometry([
        ['제2종일반주거지역', '1000'],
        ['준주거지역', '300'],
      ]),
      registerAreaSqm: null,
      limitOf,
    })!
    expect(result.smallestPart?.areaSqm).toBe('300')
    expect(result.parts.every((part) => part.areaSqm === null)).toBe(true)
    expect(result.areaDiffPercent).toBeNull()
  })

  it('근거로 법 제84조제1항·제3항과 영 제94조 원문을 붙인다', () => {
    expect(
      mixed([
        ['준주거지역', '1000'],
        ['제2종일반주거지역', '300'],
      ]).basis,
    ).toBe(MIXED_ZONING_BASIS)
    expect(MIXED_ZONING_BASIS.map((basis) => basis.sourceArticle)).toEqual([
      '제84조제1항',
      '제84조제3항',
      '제94조',
    ])
    expect(MIXED_ZONING_BASIS[2]!.sourceText).toContain('330제곱미터')
    expect(MIXED_ZONING_BASIS[2]!.sourceText).toContain('660제곱미터')
  })
})

describe('zoningMismatchReason', () => {
  it('순서가 달라도 같은 목록이면 null이다', () => {
    expect(
      zoningMismatchReason(
        ['준주거지역', '제2종일반주거지역'],
        ['제2종일반주거지역', '준주거지역'],
      ),
    ).toBeNull()
  })

  it('목록이 다르면 양쪽을 적는다', () => {
    expect(
      zoningMismatchReason(
        ['준주거지역', '제2종일반주거지역'],
        ['제2종일반주거지역'],
      ),
    ).toContain(
      '용도지역 도형으로 찾은 용도지역(제2종일반주거지역, 준주거지역)과 토지특성·토지이용계획의 용도지역(제2종일반주거지역)이 다릅니다',
    )
  })
})

const rect = (
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): AreaGeometry => ({
  type: 'Polygon',
  coordinates: [
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
      [x0, y0],
    ],
  ],
})
const area = (uname: string, geometry: AreaGeometry) => ({
  layer: '도시지역' as const,
  uname,
  sidoName: '경상북도',
  siggName: '김천시',
  dyear: '2009',
  dnum: '0361',
  geometry,
})
const parcelOf = (geometry: AreaGeometry): ParcelZonings['parcel'] => ({
  pnu: '4715010500102980003',
  jibun: '298-3 대',
  addr: '경상북도 김천시 평화동 298-3',
  jiga: '467200',
  geometry,
})

describe('zoningParts', () => {
  it('필지와 각 용도지역 도형의 교차 면적을 구하고, 같은 용도지역은 합치며, 면적이 0인 구역은 뺀다', () => {
    const result = zoningParts({
      parcel: parcelOf(rect(1000, 2000, 1100, 2060)), // 100m × 60m = 6000㎡
      zonings: [
        // 같은 용도지역 두 도형이 x 1025~1035에서 겹친다. 합치지 않으면 겹친 600㎡를 두 번 센다.
        area('제2종일반주거지역', rect(900, 1900, 1035, 2100)),
        area('제2종 일반주거지역', rect(1025, 1950, 1070, 2070)),
        area('준주거지역', rect(1070, 1900, 1300, 2100)),
        // 필지와 변만 맞닿는 구역(교차 면적 0)
        area('일반상업지역', rect(1100, 2000, 1200, 2060)),
      ],
    })
    expect(result.parcelAreaSqm.toString()).toBe('6000')
    expect(
      result.parts.map((part) => [
        part.zoningDistrictName,
        part.geometryAreaSqm.toString(),
      ]),
    ).toEqual([
      ['제2종일반주거지역', '4200'],
      ['준주거지역', '1800'],
    ])
  })

  it('MultiPolygon의 구멍 면적은 뺀다', () => {
    const result = zoningParts({
      parcel: parcelOf({
        type: 'MultiPolygon',
        coordinates: [
          [
            [
              [0, 0],
              [100, 0],
              [100, 100],
              [0, 100],
              [0, 0],
            ],
            [
              [40, 40],
              [60, 40],
              [60, 60],
              [40, 60],
              [40, 40],
            ],
          ],
        ],
      }),
      zonings: [
        area('준주거지역', rect(-10, -10, 50, 110)),
        area('제2종일반주거지역', rect(50, -10, 110, 110)),
      ],
    })
    expect(result.parcelAreaSqm.toString()).toBe('9600')
    expect(result.parts.map((part) => part.geometryAreaSqm.toString())).toEqual(
      ['4800', '4800'],
    )
  })
})

describe('이름 없는 도형과 겹친 도형', () => {
  const parcel = parcelOf(rect(0, 0, 100, 20)) // 2,000㎡
  const strip = (name: string, x0: number, x1: number) =>
    area(name, rect(x0, 0, x1, 20))

  it('이름 없는 도형은 용도지역으로 세지 않고, 그 도형만 덮은 곳은 빈 면적으로 본다', () => {
    const whole = zoningParts({
      parcel,
      zonings: [strip('', 0, 100), strip('준주거지역', 0, 100)],
    })
    expect(whole.parts.map((part) => part.zoningDistrictName)).toEqual([
      '준주거지역',
    ])
    const half = zoningParts({
      parcel,
      zonings: [strip(' ', 0, 100), strip('준주거지역', 0, 50)],
    })
    expect(half.coveredAreaSqm.toString()).toBe('1000')
    expect(zoningParts({parcel, zonings: [strip('', 0, 100)]})).toMatchObject({
      parts: [],
      slivers: [],
    })
  })

  it('5% 비고 5% 겹치면 상쇄하지 않고 둘 다 적는다', () => {
    // 준주거 0~55, 제2종 50~95: 50~55가 겹치고 95~100이 빈다.
    const result = toMixedZoning({
      geometry: zoningParts({
        parcel,
        zonings: [
          strip('준주거지역', 0, 55),
          strip('제2종일반주거지역', 50, 95),
        ],
      }),
      registerAreaSqm: '2000',
      limitOf,
    })!
    expect(result).toMatchObject({
      unassignedPercent: '5',
      overlapPercent: '5',
    })
    expect(result.reasons.join()).toContain('속하지 않습니다')
    expect(result.reasons.join()).toContain('서로 겹쳐')
  })
})

describe('경계 오차 조각', () => {
  const split = (width: number, zonings: Array<[string, number, number]>) =>
    zoningParts({
      parcel: parcelOf(rect(0, 0, width, 20)),
      zonings: zonings.map(([name, x0, x1]) => area(name, rect(x0, 0, x1, 20))),
    })
  const names = (parts: Array<{zoningDistrictName: string}>) =>
    parts.map((part) => part.zoningDistrictName)

  it('1㎡ 미만이면서 필지의 1% 미만인 조각은 slivers로 빼고, 적용 방식을 바꾸지 않는다', () => {
    // 1,000㎡ + 999.8㎡ + 녹지 0.2㎡
    const result = split(100, [
      ['제2종일반주거지역', 0, 50],
      ['준주거지역', 50, 99.99],
      ['자연녹지지역', 99.99, 200],
    ])
    expect(names(result.parts)).toEqual(['제2종일반주거지역', '준주거지역'])
    expect(names(result.slivers)).toEqual(['자연녹지지역'])
    const mixedZoning = toMixedZoning({
      geometry: result,
      registerAreaSqm: '2000',
      limitOf,
    })
    expect(mixedZoning?.unassignedPercent).toBe('0')
  })

  it('1㎡ 이상이거나 필지의 1% 이상이면 조각이 아니다', () => {
    // 2,000㎡ 필지의 정확히 1㎡(0.05%)
    expect(
      split(100, [
        ['준주거지역', 0, 99.95],
        ['자연녹지지역', 99.95, 200],
      ]).slivers,
    ).toEqual([])
    // 40㎡ 필지의 0.8㎡(2%)
    expect(
      split(2, [
        ['준주거지역', 0, 1.96],
        ['자연녹지지역', 1.96, 200],
      ]).slivers,
    ).toEqual([])
  })
})

// 실제 시드 규칙(법제처 원문 대조)을 그대로 쓴다.
const SEED_RULES: RegulationLimitRuleData[] = REGULATION_LIMIT_RULE_SEEDS.map(
  (rule, index) => ({
    ...rule,
    id: String(index + 1),
    effectiveTo: rule.effectiveTo ?? null,
    verificationStatus: '원문대조',
    revision: {
      ...NOT_LINKED,
      result: '변경없음',
      effectiveFrom: rule.effectiveFrom,
      sourceUrl: rule.sourceUrl,
    },
  }),
)
const site = (overrides: Partial<SiteContext> = {}): SiteContext => ({
  pnu: '4715010500102980003',
  address: '경상북도 김천시 평화동',
  siteAreaSqm: '5859.6',
  unknownZones: [],
  zoningDistricts: ['준주거지역', '제2종일반주거지역'],
  inGrowthManagementPlanArea: false,
  siteReasons: [],
  referenceDate: '2026-12-17',
  ...overrides,
})
// 김천 평화동 298-3의 실제 브이월드 도형으로 계산한 교차 면적(2026-12-23 조회).
const KIMCHEON_GEOMETRY: ParcelZoningParts = {
  parcelAreaSqm: new Decimal('5871.538'),
  parts: [
    {
      zoningDistrictName: '준주거지역',
      geometryAreaSqm: new Decimal('4821.1549'),
    },
    {
      zoningDistrictName: '제2종일반주거지역',
      geometryAreaSqm: new Decimal('1050.3829'),
    },
  ],
  slivers: [],
  coveredAreaSqm: new Decimal('5871.5378'),
}

describe('computeRegulationLimits 복수용도지역', () => {
  it('김천 평화동 283-3의 초안은 가중평균을 보여 주되 계획을 판정하지 않는다', () => {
    const shape = geometry([
      ['제2종일반주거지역', '76.2635'],
      ['준주거지역', '63.1578'],
    ])
    const parcel = site({pnu: '4715010500102830003', siteAreaSqm: '135.5'})
    const drafts = SEED_RULES.map((rule) => ({
      ...rule,
      verificationStatus: '초안' as const,
      reviewReason: '초안',
      blocked: false,
    }))
    const run = (rules: RegulationLimitRuleData[]) =>
      computeRegulationLimits(parcel, rules, shape, null, {
        buildingArea: '90',
        floorAreaForFar: '400',
      })
    const result = run(drafts)
    expect(result.usesDraftRules).toBe(true)
    expect(result.mixedZoning?.averageLimits).toMatchObject([
      {limitPercent: '64.53', isReferenceOnly: true},
      {limitPercent: '363.25', isReferenceOnly: true},
    ])
    expect(
      result.mixedZoning?.areaLimits?.map((r) => r.review?.status),
    ).toEqual(['확인필요', '확인필요'])
    const blocked = drafts.map((rule) =>
      rule.metric === '건폐율' && rule.zoningDistrict === '준주거지역'
        ? {...rule, blocked: true, reviewReason: '수정필요'}
        : rule,
    )
    expect(run(blocked).mixedZoning?.averageLimits).toMatchObject([
      {limitPercent: null},
      {limitPercent: '363.25'},
    ])
  })
  it('가중평균은 대지 전체를 기준으로 상한 일치와 0.0001㎡ 초과를 구별한다', () => {
    const shape = geometry([
      ['준주거지역', '670'],
      ['제2종일반주거지역', '330'],
    ])
    const run = (buildingArea: string, siteReasons: string[] = []) =>
      computeRegulationLimits(
        site({siteAreaSqm: '1000', siteReasons}),
        SEED_RULES,
        shape,
        null,
        {buildingArea, floorAreaForFar: '4100'},
      ).mixedZoning!.areaLimits!.map((l) => l.review)
    expect(run('667')).toMatchObject([
      {status: '적합', marginSqm: '0', rows: []},
      {status: '적합', marginSqm: '75'},
    ])
    expect(run('667.0001')[0]).toMatchObject({
      status: '부적합',
      marginSqm: '-0.0001',
    })
    expect(run('670', ['추가 검토'])[0]).toMatchObject({
      status: '확인필요',
      marginSqm: '-3',
    })
  })
  it('지역별 계획은 합계에 여유가 있어도 한 지역이 초과하면 부적합이고 공제 보류 시 차이만 남긴다', () => {
    const run = (uncertainArea = false) =>
      computeRegulationLimits(
        site({uncertainArea}),
        SEED_RULES,
        KIMCHEON_GEOMETRY,
        null,
        {
          zonePlans: JSON.stringify([
            {name: '제2종일반주거지역', buildingArea: '700'},
            {name: '준주거지역', buildingArea: '3000', floorAreaForFar: '0'},
          ]),
        },
      ).mixedZoning!.areaLimits!.map((l) => l.review)
    expect(run()).toMatchObject([
      {
        status: '부적합',
        planSqm: '3700',
        marginSqm: null,
        rows: [{marginSqm: '367.94675'}, {marginSqm: '-71.05162'}],
      },
      {
        status: '입력필요',
        planSqm: null,
        rows: [{planSqm: '0'}, {planSqm: null}],
      },
    ])
    expect(run(true)[0]).toMatchObject({
      status: '확인필요',
      rows: [{marginSqm: '367.94675'}, {marginSqm: '-71.05162'}],
    })
  })
  it('김천 평화동 298-3은 준주거 약 4,811㎡·제2종일반주거 약 1,048㎡로 추정한다', () => {
    const result = computeRegulationLimits(
      site(),
      SEED_RULES,
      KIMCHEON_GEOMETRY,
    )
    const {mixedZoning} = result
    expect(mixedZoning?.status).toBe('NEEDS_REVIEW')
    expect(Number(mixedZoning?.parts[0]!.areaSqm)).toBeCloseTo(4811.3, 0)
    expect(Number(mixedZoning?.parts[1]!.areaSqm)).toBeCloseTo(1048.3, 0)
    expect(
      mixedZoning?.parts.every((part) =>
        part.limits.every((limit) => limit.limitPercent !== null),
      ),
    ).toBe(true)
    // 기존 필드: 용도지역이 둘이면 대지 전체 한도(limitPercent)는 비운다. 의미는 바뀌지 않는다.
    expect(
      result.metrics.map((metric) => [metric.limitPercent, metric.maxAreaSqm]),
    ).toEqual([
      [null, null],
      [null, null],
    ])
    // 준주거 70%·500%, 제2종일반주거 60%·250%(김천시 도시계획 조례 제59조·제64조)
    const areas = mixedZoning!.areaLimits!.map(({totalSqm, parts}) =>
      [...parts.map(({maxAreaSqm}) => maxAreaSqm), totalSqm].map((value) =>
        Math.round(Number(value)),
      ),
    )
    expect(areas).toEqual([
      [3368, 629, 3997],
      [24057, 2621, 26677],
    ])
    // 도형과 토지특성의 용도지역 목록이 같으면 불일치 사유를 더하지 않는다.
    expect(result.metrics.map((m) => m.comparison?.status)).toEqual([
      '직접판단',
      '직접판단',
    ])
  })

  it('김천 공공청사 공제 면적 검토 중에도 두 지역의 참고 면적과 합계만 제공한다', () => {
    const result = computeRegulationLimits(
      site({uncertainArea: true, siteReasons: ['도시·군계획시설(공공청사)']}),
      SEED_RULES,
      KIMCHEON_GEOMETRY,
      null,
      {buildingArea: '500', floorAreaForFar: '30000'},
    )
    expect(result.mixedZoning?.smallestPart).toBeNull()
    expect(result.mixedZoning?.averageLimits).toBeNull()
    expect(result.siteNotes?.join()).toContain('공제 범위')
    expect(result.mixedZoning?.areaLimits).toMatchObject([
      {
        metric: '건폐율',
        parts: [{maxAreaSqm: '3367.94675'}, {maxAreaSqm: '628.94838'}],
        totalSqm: '3996.89513',
      },
      {
        metric: '용적률',
        parts: [{maxAreaSqm: '24056.7625'}, {maxAreaSqm: '2620.61825'}],
        totalSqm: '26677.38075',
      },
    ])
    for (const metric of result.metrics) {
      expect(metric).toMatchObject({
        limitPercent: null,
        maxAreaSqm: null,
        comparison: {
          status: '확인필요',
          marginSqm: null,
          marginPercentPoint: null,
        },
      })
    }
  })

  it('도형 조회에 실패하면 기존 결과를 그대로 주고 실패를 사유로 적는다', () => {
    const single = site({
      siteAreaSqm: '1000',
      zoningDistricts: ['제2종일반주거지역'],
    })
    const without = computeRegulationLimits(single, SEED_RULES)
    const failed = computeRegulationLimits(single, SEED_RULES, {
      failureReason:
        '필지·용도지역 도형을 가져오지 못해 용도지역별 면적을 계산하지 못했습니다(VworldConnectionError).',
    })
    expect(failed.mixedZoning).toBeNull()
    expect(failed.metrics).toEqual(without.metrics)
    expect(failed.status).toBe('CONFIRMED')
    expect(failed.siteNotes).toEqual(
      expect.arrayContaining([
        '필지·용도지역 도형을 가져오지 못해 용도지역별 면적을 계산하지 못했습니다(VworldConnectionError).',
      ]),
    )
  })

  it('도형의 용도지역이 토지특성과 다르면 대지 전체 검토 사유로 적는다', () => {
    const result = computeRegulationLimits(
      site({zoningDistricts: ['제2종일반주거지역']}),
      SEED_RULES,
      KIMCHEON_GEOMETRY,
    )
    expect(result.status).toBe('NEEDS_REVIEW')
    expect(result.siteReasons.join('\n')).toContain(
      '토지특성·토지이용계획의 용도지역(제2종일반주거지역)이 다릅니다',
    )
    expect(result.mixedZoning?.parts).toHaveLength(2)
  })

  it('도형으로도 용도지역이 하나면 mixedZoning은 null이고 결과는 도형이 없을 때와 같다', () => {
    const single = site({
      siteAreaSqm: '1000',
      zoningDistricts: ['제2종일반주거지역'],
    })
    const result = computeRegulationLimits(single, SEED_RULES, {
      parcelAreaSqm: new Decimal(1000),
      parts: [
        {
          zoningDistrictName: '제2종일반주거지역',
          geometryAreaSqm: new Decimal(1000),
        },
      ],
      slivers: [],
      coveredAreaSqm: new Decimal(1000),
    })
    expect(result).toEqual(computeRegulationLimits(single, SEED_RULES))
  })

  it('용도지역이 하나여도 필지의 1% 넘게 비면 검토필요다', () => {
    const result = computeRegulationLimits(
      site({siteAreaSqm: '1000', zoningDistricts: ['제2종일반주거지역']}),
      SEED_RULES,
      {
        parcelAreaSqm: new Decimal(1000),
        parts: [
          {
            zoningDistrictName: '제2종일반주거지역',
            geometryAreaSqm: new Decimal(500),
          },
        ],
        slivers: [],
        coveredAreaSqm: new Decimal(500),
      },
    )
    expect(result.status).toBe('NEEDS_REVIEW')
    expect(result.siteReasons.join()).toContain('50%가 어느 용도지역')
  })

  it('조각을 빼고 용도지역이 하나만 남으면 한도는 확정이고, 제외한 조각을 사유와 slivers로 남긴다', () => {
    const single = site({
      siteAreaSqm: '1000',
      zoningDistricts: ['제2종일반주거지역'],
    })
    const withSliver: ParcelZoningParts = {
      parcelAreaSqm: new Decimal('1000.02'),
      parts: [
        {
          zoningDistrictName: '제2종일반주거지역',
          geometryAreaSqm: new Decimal(1000),
        },
      ],
      slivers: [
        {
          zoningDistrictName: '제1종일반주거지역',
          geometryAreaSqm: new Decimal('0.02'),
        },
      ],
      coveredAreaSqm: new Decimal('1000.02'),
    }
    const result = computeRegulationLimits(single, SEED_RULES, withSliver)
    expect(result.mixedZoning).toBeNull()
    expect(result.status).toBe('CONFIRMED')
    expect(result.slivers).toEqual([
      {zoningDistrictName: '제1종일반주거지역', geometryAreaSqm: '0.02'},
    ])
    expect(result.siteReasons).toHaveLength(0)
    expect(result.siteNotes?.join()).toContain(
      '제외한 조각: 제1종일반주거지역 0.02㎡',
    )

    // 뺀 용도지역이 토지특성에는 있으면 진짜일 수 있으므로 검토필요다.
    const listed = computeRegulationLimits(
      site({zoningDistricts: ['제2종일반주거지역', '제1종일반주거지역']}),
      SEED_RULES,
      withSliver,
    )
    expect(listed.status).toBe('NEEDS_REVIEW')
    expect(listed.siteReasons.join()).toContain('다릅니다')
  })
})

describe('복수 지역 지표별 보류', () => {
  it.each(['330', '330.01', '660', '660.01'])(
    '최소 부분 %s㎡에서 두 지표 모두 직접 판단한다',
    (value) => {
      const parts = geometry([
        ['준주거지역', new Decimal(2000).minus(value).toString()],
        ['제2종일반주거지역', value],
      ])
      const result = computeRegulationLimits(
        site({siteAreaSqm: '2000'}),
        SEED_RULES,
        parts,
        null,
        {buildingArea: '300'},
      )
      for (const m of result.metrics)
        expect(m).toMatchObject({
          limitPercent: null,
          maxAreaSqm: null,
          comparison: {status: '직접판단', marginSqm: null},
        })
    },
  )
  const judge = (
    parts: Array<[SiteContext['zoningDistricts'][number], string]>,
    overrides: Partial<SiteContext> = {},
    rules = SEED_RULES,
  ) => {
    const shape = geometry(parts)
    return computeRegulationLimits(
      site({
        siteAreaSqm: shape.parcelAreaSqm.toString(),
        zoningDistricts: parts.map(([name]) => name),
        ...overrides,
      }),
      rules,
      shape,
    ).mixedZoning!
  }
  it('최소 부분이 330㎡이면 면적으로 가중평균한다', () => {
    const {averageLimits, areaLimits, parts, reasons} = judge([
      ['준주거지역', '670'],
      ['제2종일반주거지역', '330'],
    ])
    for (const {metric, limitPercent} of averageLimits!) {
      const [large, small] = parts.map(({limits}) =>
        Number(limits.find((limit) => limit.metric === metric)!.limitPercent),
      )
      expect(Number(limitPercent)).toBeCloseTo(large! * 0.67 + small! * 0.33, 8)
    }
    expect(reasons.join()).not.toContain('330㎡를 넘습니다')
    // 가중평균에서도 합계의 산출 내역을 제공한다.
    areaLimits!.forEach(({totalSqm, parts}, index) => {
      expect(parts).toHaveLength(2)
      expect(
        parts.reduce((sum, part) => sum + Number(part.maxAreaSqm), 0),
      ).toBeCloseTo(Number(totalSqm), 8)
      expect(Number(totalSqm)).toBeCloseTo(
        Number(averageLimits![index]!.limitPercent) * 10,
        8,
      )
    })
  })
  it.each(['330.01', '660', '660.01'])(
    '최소 부분 %s㎡이면 적용 방식을 사용자에게 맡긴다',
    (area) => {
      const {averageLimits, reasons} = judge([
        ['일반상업지역', '2000'],
        ['준주거지역', area],
      ])
      expect(averageLimits).toBeNull()
      expect(reasons.join()).toContain('직접 판단하세요')
      expect(reasons.join()).toContain('띠 모양')
    },
  )
  it('330㎡ 이하이면 상업지역이 걸쳐도 띠 모양 확인을 요구하지 않는다', () => {
    const {averageLimits, reasons} = judge([
      ['일반상업지역', '700'],
      ['준주거지역', '300'],
    ])
    expect(averageLimits).toHaveLength(2)
    expect(reasons.join()).not.toContain('띠 모양')
  })
  it('녹지지역이 걸치면 최소 부분이 녹지일 때만 가중평균한다', () => {
    const small = judge([
      ['제2종일반주거지역', '800'],
      ['자연녹지지역', '200'],
    ])
    const large = judge([
      ['자연녹지지역', '800'],
      ['제2종일반주거지역', '200'],
    ])
    expect(small.averageLimits).toHaveLength(2)
    expect(large.averageLimits).toBeNull()
    expect(large.areaLimits![0]!.parts).toHaveLength(2)
    expect(large.reasons.join()).toContain('제84조제3항')
  })
  it('면적이나 용도지역이 불확실하면 330㎡ 이하여도 판단하지 않는다', () => {
    const parts: Parameters<typeof judge>[0] = [
      ['준주거지역', '700'],
      ['제2종일반주거지역', '300'],
    ]
    expect(judge(parts, {siteAreaSqm: null}).averageLimits).toBeNull()
    expect(judge(parts, {siteAreaSqm: null}).areaLimits).toBeNull()
    expect(
      judge(parts, {zoningDistricts: ['준주거지역']}).areaLimits,
    ).toBeNull()
    expect(judge(parts, {siteAreaSqm: '1100'}).averageLimits).toBeNull()
    expect(judge(parts, {siteAreaSqm: '1100'}).areaLimits).toBeNull()
    expect(
      judge(parts, {zoningDistricts: ['준주거지역']}).averageLimits,
    ).toBeNull()
  })
  it('한 지역의 조례가 없으면 해당 면적과 그 지표의 합계만 비운다', () => {
    const {areaLimits} = judge(
      [
        ['준주거지역', '600'],
        ['제2종일반주거지역', '400'],
      ],
      {siteReasons: ['지구단위계획 확인']},
      SEED_RULES.filter(
        (r) =>
          r.metric !== '용적률' ||
          r.authorityLevel !== '조례' ||
          r.zoningDistrict !== '준주거지역',
      ),
    )
    expect(areaLimits).toMatchObject([
      {metric: '건폐율', totalSqm: '660'},
      {
        metric: '용적률',
        totalSqm: null,
        parts: [{maxAreaSqm: null}, {maxAreaSqm: '1000'}],
      },
    ])
  })
  it('조례 상한이 없는 지표는 가중평균 값을 비운다', () => {
    const {averageLimits} = judge(
      [
        ['준주거지역', '700'],
        ['제2종일반주거지역', '300'],
      ],
      {},
      SEED_RULES.filter(
        (r) => r.metric === '건폐율' || r.authorityLevel === '시행령',
      ),
    )
    expect(averageLimits![0]!.limitPercent).not.toBeNull()
    expect(averageLimits![1]!.limitPercent).toBeNull()
  })
  it('도형 실패 시 속성 지역과 근거를 보존한다', () => {
    const result = computeRegulationLimits(site(), SEED_RULES, {
      failureReason: '도형 조회 실패',
    })
    expect(result.mixedBasis).toEqual(MIXED_ZONING_BASIS)
    expect(result.mixedZoning).toBeNull()
    expect(result.siteReasons.join()).toContain('도형 조회 실패')
    for (const m of result.metrics) {
      expect(m.zones).toHaveLength(2)
      expect(m.comparison?.status).toBe('확인필요')
    }
  })
  it('용적률 조례 누락은 건폐율 직접 판단을 덮지 않는다', () => {
    const result = computeRegulationLimits(
      site(),
      SEED_RULES.filter(
        (r) => r.metric === '건폐율' || r.authorityLevel === '시행령',
      ),
      KIMCHEON_GEOMETRY,
    )
    expect(result.metrics.map((m) => m.comparison?.status)).toEqual([
      '직접판단',
      '확인필요',
    ])
    expect(result.siteReasons.join()).toContain('둘 이상의 용도지역')
  })
  it.each(['200', '800'])(
    '녹지 %s㎡에서 제3항 본문과 괄호 예외를 안내한다',
    (value) => {
      const parts = geometry([
        ['자연녹지지역', value],
        ['제2종일반주거지역', new Decimal(1000).minus(value).toString()],
      ])
      const result = computeRegulationLimits(
        site({
          siteAreaSqm: '1000',
          zoningDistricts: ['자연녹지지역', '제2종일반주거지역'],
        }),
        SEED_RULES,
        parts,
      )
      expect(result.mixedZoning?.reasons.join()).toContain('제84조제3항')
      expect(result.metrics.map((m) => m.comparison?.status)).toEqual([
        '직접판단',
        '직접판단',
      ])
    },
  )
})
