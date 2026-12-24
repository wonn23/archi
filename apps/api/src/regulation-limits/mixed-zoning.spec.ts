import type {
  AreaGeometry,
  ParcelZonings,
  RegulationLimitMetric,
} from '@archi/types'
import Decimal from 'decimal.js'
import {describe, expect, it} from 'vitest'
import {NOT_LINKED} from '@/legal/document/provision-revision.service'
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
const methodOf = (parts: Array<[string, string]>) => mixed(parts).method

describe('toMixedZoning 적용 방식(법 제84조, 영 제94조)', () => {
  it('용도지역이 하나면 null이다', () => {
    const input = geometry([['제2종일반주거지역', '1000']])
    expect(
      toMixedZoning({geometry: input, registerAreaSqm: '1000', limitOf}),
    ).toBeNull()
  })

  it('가장 작은 부분이 330㎡ 정각이면 가중평균한다', () => {
    const result = mixed([
      ['제2종일반주거지역', '1000'],
      ['준주거지역', '330'],
    ])
    expect(result.method).toBe('가중평균')
    expect(result.smallestPart).toEqual({
      zoningDistrictName: '준주거지역',
      areaSqm: '330',
    })
    // 건폐율 (1000×60 + 330×70) ÷ 1330, 용적률 (1000×250 + 330×400) ÷ 1330
    expect(result.weightedAverage).toEqual([
      {
        metric: '건폐율',
        limitPercent: new Decimal(83100).div(1330).toString(),
        maxAreaSqm: '831',
        isReferenceOnly: false,
      },
      {
        metric: '용적률',
        limitPercent: new Decimal(382000).div(1330).toString(),
        maxAreaSqm: '3820',
        isReferenceOnly: false,
      },
    ])
    expect(result.status).toBe('NEEDS_REVIEW')
  })

  it('330㎡를 조금이라도 넘으면 각각적용이고 대지 전체 한도는 없다', () => {
    const result = mixed([
      ['제2종일반주거지역', '1000'],
      ['준주거지역', '330.01'],
    ])
    expect(result.method).toBe('각각적용')
    expect(result.weightedAverage).toBeNull()
    expect(result.parts[1]!.limits[0]).toEqual({
      metric: '건폐율',
      limitPercent: '70',
      maxAreaSqm: '231.007',
      isReferenceOnly: false,
    })
  })

  it('상업지역이 있고 가장 작은 부분이 330㎡ 초과 660㎡ 이하이면 확인필요다(띠 모양 상업지역 확인)', () => {
    const at660 = mixed([
      ['일반상업지역', '2000'],
      ['제2종일반주거지역', '660'],
    ])
    expect(at660.method).toBe('확인필요')
    expect(at660.methodReason).toContain('띠 모양')
    // 띠 모양일 때 적용할 가중평균을 함께 준다.
    expect(at660.weightedAverage?.[0]!.maxAreaSqm).toBe('1996') // 2000×0.8 + 660×0.6
    // 상업지역 자체가 가장 작은 부분이어도 같다.
    expect(
      methodOf([
        ['제2종일반주거지역', '2000'],
        ['일반상업지역', '500'],
      ]),
    ).toBe('확인필요')
  })

  it('상업지역이 있어도 660㎡를 넘으면 각각적용, 330㎡ 이하이면 가중평균이다', () => {
    expect(
      methodOf([
        ['일반상업지역', '2000'],
        ['제2종일반주거지역', '660.01'],
      ]),
    ).toBe('각각적용')
    expect(
      methodOf([
        ['일반상업지역', '2000'],
        ['제2종일반주거지역', '330'],
      ]),
    ).toBe('가중평균')
  })

  it('녹지지역이 섞이면 각각적용이다. 가장 작은 부분이 녹지가 아니면 330㎡ 이하여도 각각적용이다', () => {
    const result = mixed([
      ['자연녹지지역', '2000'],
      ['제2종일반주거지역', '300'],
    ])
    expect(result.method).toBe('각각적용')
    expect(result.methodReason).toContain('제84조제3항')
  })

  it('가장 작은 부분이 녹지지역이고 330㎡ 이하이면 가중평균이다(법 제84조제3항 괄호)', () => {
    const result = mixed([
      ['제2종일반주거지역', '2000'],
      ['자연녹지지역', '330'],
    ])
    expect(result.method).toBe('가중평균')
    expect(result.methodReason).toContain('제84조제3항')
  })

  // 녹지 규칙을 먼저 보고, 가장 작은 부분이 녹지일 때 상업 규칙이 규모(330·660㎡)를 정한다.
  it.each([
    [
      [
        ['자연녹지지역', '2000'],
        ['일반상업지역', '500'],
      ],
      '각각적용',
    ],
    [
      [
        ['일반상업지역', '2000'],
        ['자연녹지지역', '300'],
      ],
      '가중평균',
    ],
    [
      [
        ['일반상업지역', '2000'],
        ['자연녹지지역', '500'],
      ],
      '확인필요',
    ],
    [
      [
        ['일반상업지역', '2000'],
        ['자연녹지지역', '700'],
      ],
      '각각적용',
    ],
  ] as Array<[Array<[string, string]>, string]>)(
    '녹지·상업 혼재 %j → %s',
    (parts, method) => {
      expect(methodOf(parts)).toBe(method)
    },
  )

  it('용도지역이 셋이면 가장 작은 부분으로 정하고 세 부분을 모두 가중평균한다', () => {
    const result = mixed([
      ['준주거지역', '1000'],
      ['일반상업지역', '200'],
      ['제2종일반주거지역', '3000'],
    ])
    expect(result.method).toBe('가중평균')
    expect(result.smallestPart.zoningDistrictName).toBe('일반상업지역')
    // 건폐율 3000×60 + 1000×70 + 200×80 = 266000, 용적률 750000 + 400000 + 200000 = 1350000
    expect(result.weightedAverage).toMatchObject([
      {
        metric: '건폐율',
        limitPercent: new Decimal(266000).div(4200).toString(),
        maxAreaSqm: '2660',
      },
      {
        metric: '용적률',
        limitPercent: new Decimal(1350000).div(4200).toString(),
        maxAreaSqm: '13500',
      },
    ])
    expect(result.parts.map((part) => part.ratioPercent)).toEqual([
      '23.81',
      '4.76',
      '71.43',
    ])
  })

  it('참고값 한도가 섞이면 가중평균도 참고값으로 표시한다', () => {
    const reference: ZoneLimitLookup = (metric, name) => ({
      ...limitOf(metric, name),
      isReferenceOnly: name === '준주거지역',
    })
    const result = mixed(
      [
        ['제2종일반주거지역', '1000'],
        ['준주거지역', '300'],
      ],
      reference,
    )
    expect(
      result.weightedAverage?.every((limit) => limit.isReferenceOnly),
    ).toBe(true)
    expect(result.parts[0]!.limits[0]!.isReferenceOnly).toBe(false)
  })

  it('한도를 모르는 용도지역이 있으면 가중평균을 null로 두고 사유를 적는다', () => {
    const result = mixed([
      ['제2종일반주거지역', '1000'],
      ['계획관리지역', '300'],
    ])
    expect(result.weightedAverage).toEqual([
      {
        metric: '건폐율',
        limitPercent: null,
        maxAreaSqm: null,
        isReferenceOnly: false,
      },
      {
        metric: '용적률',
        limitPercent: null,
        maxAreaSqm: null,
        isReferenceOnly: false,
      },
    ])
    expect(result.reasons.join('\n')).toContain(
      '건폐율 가중평균을 구하지 못했습니다',
    )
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
    expect(registered.method).toBe('가중평균')
    // 가장 작은 부분이 600㎡가 되어 330㎡ 기준을 넘는다
    expect(entered.method).toBe('각각적용')
    expect(entered.parts.map((part) => part.areaSqm)).toEqual(['1400', '600'])
    expect(entered).toMatchObject({
      siteAreaSqm: '2000',
      registerAreaSqm: '1000',
      areaDiffPercent: '0',
    })
    expect(entered.reasons.join()).toContain('입력한 대지면적(2000㎡)')
    expect(registered.reasons.join()).not.toContain('입력한 대지면적')

    const smaller = toMixedZoning({...input, enteredAreaSqm: '500'})!
    const maxAreas = (result: typeof smaller) =>
      result.weightedAverage!.map(({maxAreaSqm}) => Number(maxAreaSqm))
    expect(maxAreas(smaller)).toEqual(
      maxAreas(registered).map((area) => area / 2),
    )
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
    '용도지역이 1%% 넘게 %s 적용 방식을 확인필요로 두고 가중평균 값을 비운다',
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
      expect(result.method).toBe('확인필요')
      expect(result.methodReason).toContain('적용 방식을 정하지 않습니다')
      expect(
        result.weightedAverage?.map(({limitPercent, maxAreaSqm}) => [
          limitPercent,
          maxAreaSqm,
        ]),
      ).toEqual([
        [null, null],
        [null, null],
      ])
    },
  )

  it('빈 면적이 1% 이하이면 오차로 보고 용도지역 면적의 합을 전체로 삼는다', () => {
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
    expect(result.method).toBe('가중평균')
    // 두 지역의 한도가 같으므로 빈 1%를 0%로 세지 않으면 그 한도가 그대로 나온다.
    expect(result.weightedAverage).toMatchObject([
      {limitPercent: '60', maxAreaSqm: '600'},
      {limitPercent: '200', maxAreaSqm: '2000'},
    ])
  })

  it('토지대장 면적이 없으면 도형 면적으로 판정하고 부분 면적·가중평균은 비운다', () => {
    const result = toMixedZoning({
      geometry: geometry([
        ['제2종일반주거지역', '1000'],
        ['준주거지역', '300'],
      ]),
      registerAreaSqm: null,
      limitOf,
    })!
    expect(result.method).toBe('가중평균')
    expect(result.smallestPart.areaSqm).toBe('300')
    expect(result.parts.every((part) => part.areaSqm === null)).toBe(true)
    expect(
      result.weightedAverage?.every((limit) => limit.limitPercent === null),
    ).toBe(true)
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
      method: '확인필요',
      unassignedPercent: '5',
      overlapPercent: '5',
    })
    expect(result.methodReason).toContain('속하지 않습니다')
    expect(result.methodReason).toContain('서로 겹쳐')
    expect(
      result.weightedAverage?.every(({limitPercent}) => limitPercent === null),
    ).toBe(true)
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
    expect(mixedZoning?.method).toBe('각각적용')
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
    effectiveTo: null,
    verificationStatus: '원문대조',
    revision: NOT_LINKED,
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
  it('김천 평화동 298-3은 준주거 약 4,811㎡·제2종일반주거 약 1,048㎡로 각각적용이고, 기존 필드는 그대로다', () => {
    const result = computeRegulationLimits(
      site(),
      SEED_RULES,
      KIMCHEON_GEOMETRY,
    )
    const {mixedZoning} = result
    expect(mixedZoning?.method).toBe('각각적용')
    expect(mixedZoning?.status).toBe('NEEDS_REVIEW')
    expect(mixedZoning?.weightedAverage).toBeNull()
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
    // 도형과 토지특성의 용도지역 목록이 같으면 불일치 사유를 더하지 않는다.
    expect(result.siteReasons).toHaveLength(0)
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
    expect(failed.siteReasons).toEqual([
      '필지·용도지역 도형을 가져오지 못해 용도지역별 면적을 계산하지 못했습니다(VworldConnectionError).',
    ])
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
    expect(result.siteReasons).toHaveLength(1)
    expect(result.siteReasons[0]).toContain(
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
