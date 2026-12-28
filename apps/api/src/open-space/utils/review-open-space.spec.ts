import {describe, expect, it} from 'vitest'
import type {OpenSpaceRatio, OpenSpaceRuleData} from './rules'
import {reviewOpenSpace, type OpenSpaceInput} from './review-open-space'

const BASE_RULE: OpenSpaceRuleData = {
  authorityLevel: '조례',
  jurisdiction: '가도 나시',
  targets: [],
  areaBase: '용도별바닥면적',
  ratio: {kind: '단일', percent: '5'},
  installation: {
    maxPlaces: 2,
    minPlaceAreaSqm: '45',
    minWidthM: '5',
    minPilotiHeightM: null,
  },
  relaxation: null,
  landscapingIncluded: '규정없음',
  notes: [],
  sourceTitle: '나시 건축 조례',
  sourceArticle: '제1조',
  sourceUrl: 'https://example.test',
  sourceText: '원문',
  effectiveFrom: '2026-01-01',
  effectiveTo: null,
  verificationStatus: '원문대조',
}

const target = (
  uses: string[],
  overrides: Partial<OpenSpaceRuleData['targets'][number]> = {},
) => ({
  uses,
  excludedUses: [],
  minFloorAreaSqm: '5000',
  note: null,
  ...overrides,
})

const DECREE: OpenSpaceRuleData = {
  ...BASE_RULE,
  authorityLevel: '시행령',
  jurisdiction: '전국',
  sourceTitle: '건축법 시행령',
  targets: [
    target(['업무시설', '숙박시설']),
    target(['판매시설'], {
      excludedUses: ['농수산물도매시장'],
      note: '농수산물유통시설인지 확인하세요.',
    }),
  ],
  ratio: null,
  installation: null,
}

const ordinance = (overrides: Partial<OpenSpaceRuleData> = {}) => ({
  ...BASE_RULE,
  ...overrides,
})

const single = (percent: string): OpenSpaceRatio => ({kind: '단일', percent})

const BANDS: OpenSpaceRatio = {
  kind: '면적구간',
  bands: [
    {fromSqm: '5000', percent: '5'},
    {fromSqm: '10000', percent: '7'},
    {fromSqm: '30000', percent: '10'},
  ],
}

const input = (overrides: Partial<OpenSpaceInput> = {}): OpenSpaceInput => ({
  address: '가도 나시 다동',
  zones: [{name: '일반상업지역', areaSqm: null}],
  unknownZones: [],
  inDistrictPlanArea: false,
  buildingUse: '업무시설',
  grossFloorArea: '10000',
  groundFloors: null,
  siteArea: {sqm: '1000', from: '입력'},
  referenceDate: '2026-12-24',
  ...overrides,
})

const site = (sqm: string): OpenSpaceInput['siteArea'] => ({sqm, from: '입력'})

const review = (
  overrides: Partial<OpenSpaceInput>,
  rule: OpenSpaceRuleData | null = ordinance(),
) => reviewOpenSpace(input(overrides), rule ? [DECREE, rule] : [DECREE])

describe('최소 면적', () => {
  it.each([
    ['단일 5%', single('5'), '업무시설', '10000', '5859.6', '292.98㎡ 이상'],
    ['단일 10%', single('10'), '업무시설', '10000', '2000', '200㎡ 이상'],
    ['면적구간 7%', BANDS, '업무시설', '20000', '3000', '210㎡ 이상'],
    [
      '용도별 8%',
      {
        kind: '용도별',
        items: [
          {use: '업무시설', percent: '5'},
          {use: '판매시설', percent: '8'},
        ],
      } satisfies OpenSpaceRatio,
      '판매시설',
      '6000',
      '1000',
      '80㎡ 이상',
    ],
    // 연면적 11,000㎡에 주차장 2,000㎡가 들어 있어도 빼지 않아 7% 구간이다.
    ['주차장 포함 구간', BANDS, '업무시설', '11000', '1000', '70㎡ 이상'],
  ])('%s', (_, ratio, buildingUse, grossFloorArea, siteSqm, expected) => {
    expect(
      review(
        {buildingUse, grossFloorArea, siteArea: site(siteSqm)},
        ordinance({ratio}),
      ),
    ).toMatchObject({applicability: '해당', headline: expected, reasons: []})
  })

  it('반올림하지 않은 식을 주고, 화면 값은 작아 보이지 않게 올린다', () => {
    const item = review({siteArea: site('1234.567')}, ordinance({ratio: BANDS}))
    expect(item.calculation).toBe('1,234.567㎡ × 7% = 86.41969㎡')
    expect(item.headline).toBe('86.42㎡ 이상')
    expect(item.minimumAreas).toEqual([{label: null, minimumAreaSqm: '86.42'}])
  })

  it('설치 대상이 아니면 최소 면적의 숫자를 주지 않는다', () => {
    expect(review({grossFloorArea: '4999'}).minimumAreas).toEqual([])
  })

  it('면적구간의 경계는 이상으로 본다', () => {
    const at = (grossFloorArea: string) =>
      review({grossFloorArea}, ordinance({ratio: BANDS})).headline
    expect(at('9999.9')).toBe('50㎡ 이상')
    expect(at('10000')).toBe('70㎡ 이상')
    expect(at('30000')).toBe('100㎡ 이상')
  })
})

describe('규모', () => {
  it('5,000㎡면 해당, 4,999㎡면 해당없음이다', () => {
    expect(review({grossFloorArea: '5000'}).applicability).toBe('해당')
    expect(review({grossFloorArea: '4999'})).toMatchObject({
      applicability: '해당없음',
      headline: null,
      calculation: null,
      reasons: [],
    })
  })

  it('주차장 1,000㎡가 든 연면적 5,500㎡도 그대로 따져 해당이고, 그 사실을 안내한다', () => {
    const item = review({grossFloorArea: '5500'})
    expect(item.applicability).toBe('해당')
    expect(item.notices.join()).toContain('주차장 면적을 포함한 연면적')
  })
})

describe('조례 수집 여부', () => {
  it('해당이지만 관할 조례가 없으면 면적 없이 확인필요다', () => {
    const item = review({}, null)
    expect(item).toMatchObject({
      applicability: '확인필요',
      headline: null,
      calculation: null,
    })
    expect(item.conclusions.join()).not.toContain('%')
  })

  it('조례에 없는 용도는 조례가 있으면 해당없음, 없으면 확인필요다', () => {
    const query = {buildingUse: '의료시설'}
    expect(review(query).applicability).toBe('해당없음')
    expect(review(query, null).applicability).toBe('확인필요')
  })

  it('조례가 없으면 시행령 규모에 못 미쳐도 해당없음으로 단정하지 않는다', () => {
    expect(review({grossFloorArea: '4999'}, null).applicability).toBe(
      '확인필요',
    )
  })

  it('폐기한 규칙과 기준일에 시행 전인 규칙은 쓰지 않는다', () => {
    expect(
      review({}, ordinance({verificationStatus: '폐기'})).applicability,
    ).toBe('확인필요')
    expect(
      review({}, ordinance({effectiveFrom: '2027-01-01'})).applicability,
    ).toBe('확인필요')
  })

  it('관할이 겹치면 더 좁은 지자체의 조례를 쓴다', () => {
    const wide = ordinance({jurisdiction: '가도', ratio: single('10')})
    const item = reviewOpenSpace(input(), [DECREE, wide, ordinance()])
    expect(item.headline).toBe('50㎡ 이상')
  })

  it('광역시 안의 군은 군의 조례가 없으면 광역시 조례로 정하지 않는다', () => {
    const metropolis = ordinance({jurisdiction: '가나광역시'})
    const at = (address: string, rules: OpenSpaceRuleData[]) =>
      reviewOpenSpace(input({address}), [DECREE, metropolis, ...rules])
        .applicability
    expect(at('가나광역시 다군 라읍', [])).toBe('확인필요')
    expect(at('가나광역시 마구 바동', [])).toBe('해당')
    expect(
      at('가나광역시 다군 라읍', [
        ordinance({jurisdiction: '가나광역시 다군'}),
      ]),
    ).toBe('해당')
  })
})

describe('지역', () => {
  const EXCLUSIVE = {name: '제1종전용주거지역', areaSqm: null}

  it('전용주거지역만 있으면 해당없음이고 지정·공고 지역을 안내한다', () => {
    const item = review({zones: [EXCLUSIVE]})
    expect(item.applicability).toBe('해당없음')
    expect(item.notices.join()).toContain('지정·공고')
  })

  it('조례가 없어도 대상 지역이 아니면 해당없음이다', () => {
    expect(review({zones: [EXCLUSIVE]}, null).applicability).toBe('해당없음')
  })

  it('대상 지역과 아닌 지역에 걸치면 고르지 않고 용도지역별로 보여 준다', () => {
    const item = review({
      zones: [
        {name: '일반상업지역', areaSqm: '700'},
        {name: '자연녹지지역', areaSqm: '300'},
      ],
    })
    expect(item).toMatchObject({applicability: '직접판단', headline: null})
    expect(item.judgments).toHaveLength(1)
    expect(item.judgments[0]!.reference).toContain('건축법 제54조')
    expect(item.judgments[0]!.cases).toMatchObject([
      {label: '일반상업지역(약 700㎡)', applicability: '해당'},
      {label: '자연녹지지역(약 300㎡)', applicability: '해당없음'},
    ])
    expect(item.judgments[0]!.cases[0]!.result).toContain('50㎡ 이상')
  })

  it('걸친 대지라도 규모가 모자라면 해당없음이고 판단할 것을 남기지 않는다', () => {
    const item = review({
      grossFloorArea: '100',
      zones: [{name: '일반상업지역', areaSqm: null}, EXCLUSIVE],
    })
    expect(item).toMatchObject({applicability: '해당없음', judgments: []})
  })

  it('걸친 대지의 조례가 없으면 확인필요가 앞서고 판단할 것도 함께 보여 준다', () => {
    const item = review(
      {zones: [{name: '일반상업지역', areaSqm: null}, EXCLUSIVE]},
      null,
    )
    expect(item.applicability).toBe('확인필요')
    expect(item.judgments[0]!.cases[0]!.applicability).toBe('확인필요')
  })

  it('용도지역을 모르거나 해석하지 못하면 확인필요다', () => {
    expect(review({zones: []}).applicability).toBe('확인필요')
    expect(review({unknownZones: ['낯선지역']}).applicability).toBe('확인필요')
  })
})

describe('용도', () => {
  it('빼는 용도는 해당없음이고, 넓은 분류로 고르면 확인할 것을 안내한다', () => {
    expect(review({buildingUse: '농수산물도매시장'}).applicability).toBe(
      '해당없음',
    )
    expect(review({buildingUse: '판매시설'}).notices).toContain(
      '농수산물유통시설인지 확인하세요.',
    )
  })

  it('조례가 조건 없이 대상으로 정한 용도에는 시행령의 용도 조건을 안내하지 않는다', () => {
    const wide = ordinance({targets: [target(['판매시설'])]})
    expect(review({buildingUse: '판매시설'}, wide).notices).not.toContain(
      '농수산물유통시설인지 확인하세요.',
    )
  })

  it('고른 용도의 일부만 조례 대상이면 직접판단이다', () => {
    const hospital = ordinance({targets: [target(['종합병원'])]})
    const item = review({buildingUse: '의료시설'}, hospital)
    expect(item.applicability).toBe('직접판단')
    expect(item.judgments[0]!.cases).toMatchObject([
      {label: '종합병원', applicability: '해당'},
      {label: '그 밖의 의료시설', applicability: '해당없음'},
    ])
    expect(review({buildingUse: '종합병원'}, hospital).applicability).toBe(
      '해당',
    )
    expect(review({buildingUse: '요양병원'}, hospital).applicability).toBe(
      '해당없음',
    )
  })

  it('분류를 모르는 용도는 확인필요다', () => {
    expect(review({buildingUse: '우주기지'}).applicability).toBe('확인필요')
  })
})

describe('대지면적과 지구단위계획', () => {
  it('토지대장 면적을 쓰면 안내하고, 면적을 모르면 확인필요다', () => {
    const register = review({siteArea: {sqm: '5859.6', from: '토지대장'}})
    expect(register.headline).toBe('292.98㎡ 이상')
    expect(register.notices.join()).toContain('토지대장 면적(5,859.6㎡)')
    expect(review({siteArea: null})).toMatchObject({
      applicability: '확인필요',
      headline: null,
    })
  })

  it('지구단위계획구역이면 고시를 확인하라고 적는다', () => {
    expect(review({}).districtPlan).toBeNull()
    expect(review({inDistrictPlanArea: true}).districtPlan?.message).toContain(
      '지구단위계획',
    )
  })
})

describe('용도별 면적구간과 층수 조건', () => {
  const USE_BANDS: OpenSpaceRatio = {
    kind: '용도별면적구간',
    items: [
      {
        uses: ['업무시설', '판매시설'],
        bands: [
          {fromSqm: '0', percent: '6'},
          {fromSqm: '10000', percent: '8'},
        ],
      },
      {uses: ['숙박시설'], bands: [{fromSqm: '0', percent: '5'}]},
    ],
  }
  const HIGH_RISE = '16층 이상인 건축물'
  const highRise = target([], {
    excludedUses: ['공동주택'],
    condition: {label: HIGH_RISE, minFloors: 16},
  })
  const withHighRise = ordinance({
    targets: [highRise],
    ratio: {
      kind: '용도별',
      items: [
        {use: '업무시설', percent: '5'},
        {use: HIGH_RISE, percent: '10'},
      ],
    },
  })

  it.each([
    ['업무시설', '9999.99', '60㎡ 이상'],
    ['업무시설', '10000', '80㎡ 이상'],
    ['숙박시설', '40000', '50㎡ 이상'],
  ])('%s %s㎡는 용도와 규모에 맞는 비율이다', (buildingUse, area, expected) => {
    const rule = ordinance({ratio: USE_BANDS})
    const result = review({buildingUse, grossFloorArea: area}, rule)
    expect(result).toMatchObject({applicability: '해당', headline: expected})
    expect(result.legalBasis[0]!.jurisdiction).toBe(rule.jurisdiction)
    expect(result.legalBasis[0]!.summary).toContain(
      '면적(업무시설, 판매시설): 대지면적의 10,000㎡ 미만 6%, 10,000㎡ 이상 8% 이상',
    )
  })

  it('비율을 정한 상한 면적부터는 비율을 짐작하지 않는다', () => {
    const rule = ordinance({ratio: {...BANDS, untilSqm: '50000'}})
    expect(review({grossFloorArea: '49999'}, rule).applicability).toBe('해당')
    expect(review({grossFloorArea: '50000'}, rule)).toMatchObject({
      applicability: '확인필요',
      headline: null,
    })
  })

  it('층수를 알면 층수 조건을 가리고, 용도 비율과 함께 맞으면 큰 비율을 쓴다', () => {
    const factory = {buildingUse: '공장'}
    expect(
      review({...factory, groundFloors: 15}, withHighRise).applicability,
    ).toBe('해당없음')
    expect(review({...factory, groundFloors: 16}, withHighRise).headline).toBe(
      '100㎡ 이상',
    )
    expect(review({groundFloors: 16}, withHighRise).headline).toBe('100㎡ 이상')
    expect(review({groundFloors: 5}, withHighRise).headline).toBe('50㎡ 이상')
    expect(
      review({buildingUse: '아파트', groundFloors: 20}, withHighRise)
        .applicability,
    ).toBe('해당없음')
  })

  it('층수를 모르면 경우별 결과를 보여 준다', () => {
    const result = review({buildingUse: '공장'}, withHighRise)
    expect(result.applicability).toBe('직접판단')
    expect(result.judgments[0]!.cases).toMatchObject([
      {label: HIGH_RISE, applicability: '해당'},
      {label: '그 밖의 공장', applicability: '해당없음'},
    ])
  })

  it('층수를 모르면 규모가 작아도 층수 조건으로 대상이 될 수 있어 해당없음으로 정하지 않는다', () => {
    const anySize = ordinance({
      targets: [{...highRise, minFloorAreaSqm: '0'}],
    })
    const small = {grossFloorArea: '3000'}
    const result = review(small, anySize)
    expect(result.applicability).toBe('직접판단')
    expect(result.judgments[0]!.cases).toMatchObject([
      {label: HIGH_RISE, applicability: '해당'},
      {label: '그 밖의 업무시설', applicability: '해당없음'},
    ])
    expect(review({...small, groundFloors: 5}, anySize).applicability).toBe(
      '해당없음',
    )
    // 비율이 5,000㎡부터 정해져 있으면 면적은 내지 못한다
    expect(review(small, {...anySize, ratio: BANDS}).applicability).toBe(
      '확인필요',
    )
  })

  it('층수에 따라 비율이 다르면 층수를 모르는 채로 면적을 확정하지 않는다', () => {
    const result = review({}, withHighRise)
    expect(result).toMatchObject({applicability: '직접판단', headline: null})
    expect(result.conclusions[0]).toContain('설치 대상입니다')
    expect(result.judgments[0]!.question).toBe(
      `조례가 면적 비율을 다르게 정한 건축물(${HIGH_RISE})인지`,
    )
    const [high, other] = result.judgments[0]!.cases
    expect(high!.result).toContain('100㎡ 이상')
    expect(other).toMatchObject({
      label: '그 밖의 업무시설',
      applicability: '해당',
    })
    expect(other!.result).toContain('50㎡ 이상')
    // 비율이 같으면 층수를 몰라도 확정한다
    expect(review({}, ordinance({targets: [highRise]})).applicability).toBe(
      '해당',
    )
  })

  it('층수와 대지면적을 모두 몰라도 설치 대상인 것은 알린다', () => {
    const result = review({siteArea: null}, withHighRise)
    expect(result.applicability).toBe('확인필요')
    expect(result.conclusions[0]).toBe(
      '용도·규모·지역은 설치 대상입니다. 최소 면적은 확인하지 못했습니다.',
    )
  })

  it('일부 경우의 면적만 확인했으면 확인한 면적을 함께 적는다', () => {
    const rule = ordinance({
      targets: [target(['업무시설']), highRise],
      ratio: {kind: '용도별', items: [{use: HIGH_RISE, percent: '10'}]},
    })
    const {applicability, conclusions} = review({}, rule)
    expect(applicability).toBe('확인필요')
    expect(conclusions[0]).toContain('설치 대상입니다')
    expect(conclusions[1]).toBe(`면적을 확인한 경우: ${HIGH_RISE} 100㎡ 이상.`)
  })

  it('경우마다 비율이 다르면 용도지역별 결과에 모든 경우의 면적을 적는다', () => {
    const rule = ordinance({
      targets: [target(['종합병원']), highRise],
      ratio: {
        kind: '용도별',
        items: [
          {use: '종합병원', percent: '8'},
          {use: HIGH_RISE, percent: '10'},
        ],
      },
    })
    const {judgments} = review(
      {
        buildingUse: '의료시설',
        zones: [
          {name: '일반상업지역', areaSqm: null},
          {name: '자연녹지지역', areaSqm: null},
        ],
      },
      rule,
    )
    const [inside] = judgments[1]!.cases
    expect(inside!.applicability).toBe('해당')
    expect(inside!.result).toContain('종합병원 80㎡ 이상')
    expect(inside!.result).toContain(`${HIGH_RISE} 100㎡ 이상`)
  })
})

describe('조례를 모으지 못한 곳', () => {
  it('통합특별시의 시·군은 자기 조례가 없으면 통합특별시 조례로 정하지 않는다', () => {
    const rule = ordinance({jurisdiction: '가나통합특별시'})
    const of = (address: string) => review({address}, rule).applicability
    expect(of('가나통합특별시 다구 라동')).toBe('해당')
    expect(of('가나통합특별시 다군 라읍')).toBe('확인필요')
  })

  it('미수집으로 기록한 지자체는 그 사유와 함께 확인필요로 둔다', () => {
    const result = review({address: '제주특별자치도 제주시 이도이동'}, null)
    expect(result.applicability).toBe('확인필요')
    expect(result.reasons[0]).toContain('제주특별자치도의 건축조례는')
  })
})
