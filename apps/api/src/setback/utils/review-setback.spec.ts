import {describe, expect, it} from 'vitest'
import {SETBACK_RULE_SEEDS} from '@/setback/seed/setback-rules'
import {reviewSetback, type SetbackInput} from './review-setback'

const GIMCHEON = '경상북도 김천시 평화동'
const SEOUL = '서울특별시 종로구 청운동'
const SUWON = '경기도 수원시 장안구 파장동'
const GANGNEUNG = '강원특별자치도 강릉시 교동'
/** 건축조례를 수집한 지자체가 아닌 곳 */
const UNCOLLECTED = '가상도 미수집시 북문로'

const zones = (...names: string[]) =>
  names.map((name) => ({name, areaSqm: null}))

const review = (
  address: string | null,
  buildingUse: string,
  grossFloorArea: string,
  overrides: Partial<SetbackInput> = {},
) =>
  reviewSetback(
    {
      address,
      zones: zones('제2종일반주거지역'),
      unknownZones: [],
      inDistrictPlanArea: false,
      inIndustrialComplex: false,
      buildingUse,
      grossFloorArea,
      groundFloors: null,
      referenceDate: '2026-12-24',
      ...overrides,
    },
    SETBACK_RULE_SEEDS,
  )

const commercial = {zones: zones('일반상업지역')}
const straddling = {zones: zones('준주거지역', '제2종일반주거지역')}

describe('예시 화면의 문구', () => {
  it('2번 해당: 두 거리가 모두 정해진다', () => {
    const item = review(GIMCHEON, '판매시설', '1500', {
      ...straddling,
      groundFloors: 3,
    })
    expect(item).toMatchObject({
      key: 'setback',
      category: '대지및배치',
      title: '대지 안의 공지',
      applicability: '해당',
      headline: '건축선 3m 이상 · 인접 대지 2m 이상',
      calculation: null,
      districtPlan: null,
      judgments: [],
      reasons: [],
    })
    expect(item.conclusions).toEqual([
      '건축선에서 건축물의 각 부분까지 3m 이상 띄움',
      '인접 대지경계선에서 건축물의 각 부분까지 2m 이상 띄움',
    ])
    expect(
      item.legalBasis.map(
        ({sourceTitle, sourceArticle, effectiveFrom, summary}) => [
          `${sourceTitle} ${sourceArticle}`,
          effectiveFrom,
          summary,
        ],
      ),
    ).toEqual([
      [
        '김천시 건축 조례 제34조, 별표 4',
        '2025-12-26',
        [
          '건축선: 바닥면적 합계 1,000㎡ 이상인 판매시설 3m 이상',
          '인접 대지경계선: 상업지역이 아닌 지역의 바닥면적 합계 1,000㎡ 이상인 판매시설 2m 이상',
        ],
      ],
      [
        '건축법 시행령 제80조의2, 별표 2',
        '2026-11-12',
        [
          '조례가 정할 수 있는 범위: 건축선 3m 이상 6m 이하, 인접 대지경계선 1.5m 이상 6m 이하',
        ],
      ],
      [
        '건축법 제58조',
        '2026-11-12',
        [
          '건축선과 인접 대지경계선에서 6m 이내의 범위에서 조례로 정하는 거리 이상을 띄움',
        ],
      ],
    ])
    expect(item.notices).toEqual([
      '주차장 면적을 포함한 연면적(1,500㎡) 전부를 판매시설로 쓰는 것으로 봅니다.',
      '건축선은 도로 경계선과 다를 수 있습니다. 도로 폭이 모자라거나 건축선이 따로 지정되어 있으면 물러난 선에서 잽니다.',
      '너비 20m 이상 도로를 포함해 2개 이상의 도로에 접하면, 그 20m 이상 도로 쪽에는 건축선 거리를 적용하지 않습니다(시행령 별표 2 비고).',
      '맞벽 건축과 연결복도에는 적용하지 않습니다(건축법 제59조).',
    ])
  })

  it('1번 한쪽만 해당: 두 경계선을 모두 적는다', () => {
    const item = review(GIMCHEON, '판매시설', '1500', {
      ...commercial,
      groundFloors: 3,
    })
    expect(item).toMatchObject({
      applicability: '해당',
      headline: '건축선 3m 이상 · 인접 대지 해당없음',
    })
    expect(item.conclusions[1]).toBe(
      '인접 대지경계선: 조례가 상업지역의 판매시설에는 띄어야 할 거리를 정하지 않음',
    )
  })

  it('3번 해당없음: 조례가 거리를 정하지 않는다', () => {
    const item = review(GIMCHEON, '공공업무시설', '10000', {
      ...straddling,
      groundFloors: 5,
    })
    expect(item).toMatchObject({
      applicability: '해당없음',
      headline: null,
      judgments: [],
      reasons: [],
    })
    expect(item.conclusions).toEqual([
      '건축선: 조례가 이 용도와 규모(공공업무시설, 10,000㎡, 5층)에는 띄어야 할 거리를 정하지 않음',
      '인접 대지경계선: 조례가 이 용도와 규모에는 띄어야 할 거리를 정하지 않음',
    ])
    expect(
      item.legalBasis.map(({authorityLevel, jurisdiction}) => [
        authorityLevel,
        jurisdiction,
      ]),
    ).toEqual([
      ['조례', '경상북도 김천시'],
      ['법률', '전국'],
    ])
    expect(item.legalBasis[0]!.summary).toEqual([
      '거리를 정한 용도: 공장, 창고, 판매시설, 숙박시설, 문화 및 집회시설, 종교시설, 공동주택 등',
      '입력한 용도와 규모(공공업무시설, 10,000㎡, 5층)에 맞는 항목이 없음',
    ])
    expect(item.notices).toEqual([
      '인접 대지경계선은 민법 제242조의 0.5m 이상 거리와 정북 일조 거리를 따로 확인하세요.',
      '주차장 면적을 포함한 연면적(10,000㎡) 전부를 공공업무시설로 쓰는 것으로 봅니다.',
      '맞벽 건축과 연결복도에는 적용하지 않습니다(건축법 제59조).',
    ])
  })

  it('4번 직접판단: 소화설비 설치 여부로 갈린다', () => {
    const item = review(GIMCHEON, '아파트', '8000', {
      ...commercial,
      groundFloors: 12,
    })
    expect(item).toMatchObject({
      applicability: '직접판단',
      headline: '건축선 4m 이상 · 인접 대지 직접판단',
      reasons: [],
    })
    expect(item.conclusions).toEqual([
      '건축선에서 건축물의 각 부분까지 4m 이상 띄움',
      '인접 대지경계선: 아래 직접 판단할 것에 따라 달라짐',
    ])
    expect(item.judgments).toEqual([
      {
        question:
          '인접 대지경계선: 스프링클러 같은 자동식 소화설비를 설치하는지',
        cases: [
          {
            label: '설치함',
            applicability: '해당없음',
            result: '상업지역의 공동주택은 거리를 적용하지 않습니다.',
          },
          {
            label: '설치하지 않음',
            applicability: '해당',
            result: '4m 이상 띄웁니다.',
          },
        ],
        reference: '김천시 건축 조례 별표 4 제2호의 공동주택',
      },
    ])
    expect(item.legalBasis.slice(0, 2).map(({summary}) => summary)).toEqual([
      [
        '건축선: 아파트 4m 이상',
        '인접 대지경계선: 아파트 4m 이상. 상업지역에서 자동식 소화설비를 설치한 공동주택은 제외',
      ],
      [
        '조례가 정할 수 있는 범위: 아파트는 건축선과 인접 대지경계선 모두 2m 이상 6m 이하',
      ],
    ])
    expect(item.notices).toEqual([
      '주차장 면적을 포함한 연면적(8,000㎡) 전부를 아파트로 쓰는 것으로 봅니다.',
      '건축선은 도로 경계선과 다를 수 있습니다. 도로 폭이 모자라거나 건축선이 따로 지정되어 있으면 물러난 선에서 잽니다.',
      '맞벽 건축과 연결복도에는 적용하지 않습니다(건축법 제59조).',
    ])
  })

  it('5번 확인필요: 관할 조례를 모으지 못했다', () => {
    const item = review(UNCOLLECTED, '판매시설', '1500', {
      zones: zones('준주거지역'),
      groundFloors: 3,
    })
    expect(item).toMatchObject({
      applicability: '확인필요',
      headline: null,
      judgments: [],
    })
    expect(item.conclusions).toEqual([
      '건축선: 조례가 3m 이상 6m 이하에서 정함. 정확한 거리는 확인하지 못함',
      '인접 대지경계선: 조례가 1.5m 이상 6m 이하에서 정함. 정확한 거리는 확인하지 못함',
    ])
    expect(item.reasons).toEqual([
      '관할 건축조례의 대지 안의 공지 기준을 수집하지 못했습니다. 띄어야 할 거리는 조례로 정하므로 조례를 확인해야 합니다(건축법 제58조).',
    ])
    expect(item.legalBasis[0]!.summary).toEqual([
      '조례가 정할 수 있는 범위: 바닥면적 합계 1,000㎡ 이상인 판매시설은 건축선 3m 이상 6m 이하, 인접 대지경계선 1.5m 이상 6m 이하',
    ])
    expect(item.notices).toHaveLength(4)
  })
})

describe('조례 값', () => {
  it.each<[string, string, string, Partial<SetbackInput>, string | null]>([
    [GIMCHEON, '판매시설', '1500', {}, '건축선 3m 이상 · 인접 대지 2m 이상'],
    [GIMCHEON, '판매시설', '999', {groundFloors: 3}, null],
    [
      GIMCHEON,
      '아파트',
      '8000',
      {zones: zones('준주거지역')},
      '건축선 4m 이상 · 인접 대지 4m 이상',
    ],
    [
      GIMCHEON,
      '공장',
      '600',
      {zones: zones('준공업지역'), groundFloors: 1},
      '건축선 1.5m 이상 · 인접 대지 1m 이상',
    ],
    [
      GIMCHEON,
      '공장',
      '600',
      {zones: zones('일반공업지역'), groundFloors: 1},
      null,
    ],
    [SEOUL, '집회장', '900', {}, '건축선 1m 이상 · 인접 대지 1m 이상'],
    [SUWON, '업무시설', '5000', {}, '건축선 3m 이상 · 인접 대지 0.5m 이상'],
    [SUWON, '업무시설', '10000', {}, '건축선 5m 이상 · 인접 대지 0.5m 이상'],
    [GANGNEUNG, '아파트', '8000', {}, '건축선 6m 이상 · 인접 대지 6m 이상'],
  ])('%s %s %s㎡ %o → %s', (address, use, area, overrides, headline) => {
    const item = review(address, use, area, overrides)
    expect(item.headline).toBe(headline)
    expect(item.applicability).toBe(headline ? '해당' : '해당없음')
  })

  it('수원 업무시설 10,000㎡는 심의 완화 단서를 안내한다', () => {
    expect(review(SUWON, '업무시설', '10000').notices.join()).toContain(
      '건축위원회 심의를 거쳐 완화',
    )
    expect(review(SUWON, '업무시설', '5000').notices.join()).not.toContain(
      '건축위원회 심의',
    )
  })

  it('산업단지의 공장에는 거리를 적용하지 않고 그 까닭을 적는다', () => {
    const item = review(GIMCHEON, '공장', '600', {
      zones: zones('준공업지역'),
      groundFloors: 1,
      inIndustrialComplex: true,
    })
    expect(item.applicability).toBe('해당없음')
    expect(item.conclusions[0]).toBe(
      '건축선: 조례가 산업단지의 공장에는 띄어야 할 거리를 정하지 않음',
    )
  })

  it('처마선과 외벽선에서 재는 거리를 나누어 적는다', () => {
    const item = review('전북특별자치도 전주시 완산구', '다중주택', '300')
    expect(item.conclusions[1]).toBe(
      '인접 대지경계선에서 처마선까지 0.5m 이상, 외벽선까지 1m 이상 띄움',
    )
    expect(item.headline).toBe(
      '건축선 해당없음 · 인접 대지 처마선 0.5m·외벽선 1m 이상',
    )
  })

  it('한옥처럼 입력으로 알 수 없는 건축물의 거리는 판정을 바꾸지 않고 안내한다', () => {
    const item = review(SUWON, '업무시설', '5000')
    expect(item.notices).toContain(
      '한옥이면 건축선에서 외벽선까지 1m 이상, 인접 대지경계선에서 처마선까지 0.5m 이상, 외벽선까지 1m 이상 띄웁니다.',
    )
  })
})

describe('직접판단', () => {
  const labels = (item: ReturnType<typeof review>) =>
    item.judgments.map(({question, cases}) => [
      question,
      cases.map(({label, applicability, result}) =>
        [label, applicability, result].join('|'),
      ),
    ])

  it('세부 용도마다 거리가 다르면 두 경계선을 한 카드에 보여 준다', () => {
    const item = review(GIMCHEON, '공동주택', '3000', {
      zones: zones('준주거지역'),
      groundFloors: 5,
    })
    expect(item.headline).toBeNull()
    expect(labels(item)).toEqual([
      [
        '건축선, 인접 대지경계선: 공동주택 가운데 어느 용도인지',
        [
          '아파트|해당|4m 이상 띄웁니다.',
          '연립주택|해당|2m 이상 띄웁니다.',
          '다세대주택|해당|1m 이상 띄웁니다.',
          '그 밖의 공동주택|해당없음|조례가 띄어야 할 거리를 정하지 않았습니다.',
        ],
      ],
    ])
  })

  it('용도지역마다 거리가 다르면 지역별 결과를 보여 준다', () => {
    const item = review(GIMCHEON, '판매시설', '1500', {
      zones: [
        {name: '제2종일반주거지역', areaSqm: '120.5'},
        {name: '일반상업지역', areaSqm: null},
      ],
      groundFloors: 3,
    })
    expect(item.headline).toBe('건축선 3m 이상 · 인접 대지 직접판단')
    expect(labels(item)).toEqual([
      [
        '인접 대지경계선: 어느 용도지역 기준으로 볼지',
        [
          '제2종일반주거지역(약 120.5㎡)|해당|2m 이상 띄웁니다.',
          '일반상업지역|해당없음|조례가 띄어야 할 거리를 정하지 않았습니다.',
        ],
      ],
    ])
    expect(item.judgments[0]!.reference).toContain('건축법 제54조')
  })

  it('층수 조건은 15층이면 해당없음, 16층이면 해당, 비우면 층수를 묻는다', () => {
    const at = (groundFloors: number | null) =>
      review(GIMCHEON, '종합병원', '3000', {groundFloors})
    expect(at(15).applicability).toBe('해당없음')
    expect(at(16).headline).toBe('건축선 3m 이상 · 인접 대지 2m 이상')
    const unknown = at(null)
    expect(labels(unknown)).toEqual([
      [
        '건축선: 16층 이상인지',
        [
          '16층 이상|해당|3m 이상 띄웁니다.',
          '15층 이하|해당없음|조례가 띄어야 할 거리를 정하지 않았습니다.',
        ],
      ],
      [
        '인접 대지경계선: 16층 이상인지',
        [
          '16층 이상|해당|2m 이상 띄웁니다.',
          '15층 이하|해당없음|조례가 띄어야 할 거리를 정하지 않았습니다.',
        ],
      ],
    ])
    expect(unknown.judgments[0]!.reference).toContain('지상 층수를 입력하면')
  })

  it('나열하지 않은 용도가 16층 이상이면 두 읽기의 결과를 보여 준다', () => {
    const item = review(GIMCHEON, '공공업무시설', '10000', {groundFloors: 16})
    expect(labels(item)).toEqual([
      [
        '건축선, 인접 대지경계선: "16층 이상"이 모든 용도에 걸리는지',
        [
          '모든 용도|해당|건축선 3m 이상, 인접 대지경계선 2m 이상 띄웁니다.',
          '나열한 용도만|해당없음|조례가 띄어야 할 거리를 정하지 않았습니다.',
        ],
      ],
    ])
  })

  it('구역에 따라 다른 거리는 뒤의 질문이 필요 없으면 묻지 않는다', () => {
    const item = review(SUWON, '아파트', '8000')
    expect(labels(item)[0]![1]).toEqual([
      '수원화성 역사문화환경 보존지역|해당|4m 이상 띄웁니다.',
      '수원화성 역사문화환경 보존지역 외의 지역 · 재개발·재건축구역|해당|3m 이상 띄웁니다.',
      '수원화성 역사문화환경 보존지역 외의 지역 · 재개발·재건축구역 외의 지역|해당|6m 이상 띄웁니다.',
    ])
  })

  it('도시형생활주택은 아파트·연립주택·다세대주택으로 나누어 본다', () => {
    const item = review(SEOUL, '도시형생활주택', '2000')
    expect(labels(item)[0]![1]).toEqual([
      '아파트, 연립주택|해당|2m 이상 띄웁니다.',
      '다세대주택|해당|1m 이상 띄웁니다.',
    ])
  })
})

describe('확인필요', () => {
  it('시행 전인 조례는 기준일 전에 쓰지 않는다', () => {
    const item = review(GIMCHEON, '판매시설', '1500', {
      referenceDate: '2025-12-25',
    })
    expect(item.applicability).toBe('확인필요')
    expect(item.conclusions[0]).toBe('건축선: 거리를 확인하지 못함')
  })

  it('분류할 수 없는 용도와 모르는 법정동은 사유를 적는다', () => {
    expect(review(GIMCHEON, '모르는용도', '1500').reasons.join()).toContain(
      '어느 용도인지 정하지 못했습니다',
    )
    expect(review(null, '판매시설', '1500').reasons.join()).toContain(
      '법정동을 확인하지 못해',
    )
  })

  it('용도지역을 몰라도 어느 지역이든 같은 거리는 쓰고, 다르면 확인필요다', () => {
    const item = review(GIMCHEON, '판매시설', '1500', {
      zones: [],
      groundFloors: 3,
    })
    expect(item.headline).toBe('건축선 3m 이상 · 인접 대지 확인필요')
    expect(item.applicability).toBe('확인필요')
    expect(item.reasons).toHaveLength(1)
  })

  it('거리를 다른 법에 맡긴 행이 맞으면 그 문장을 사유에 적는다', () => {
    const [base] = SETBACK_RULE_SEEDS.filter(
      ({jurisdiction, distanceM}) =>
        jurisdiction === '경상북도 김천시' && distanceM === null,
    )
    const item = reviewSetback(
      {
        address: GIMCHEON,
        zones: zones('준주거지역'),
        unknownZones: [],
        inDistrictPlanArea: true,
        inIndustrialComplex: false,
        buildingUse: '단독주택',
        grossFloorArea: '100',
        groundFloors: 1,
        referenceDate: '2026-12-24',
      },
      [{...base!, conditions: []}],
    )
    expect(item.reasons.join()).toContain('한옥 등 건축자산의 진흥에 관한 법률')
    expect(item.districtPlan?.message).toContain('건축한계선·벽면선')
  })
})

describe('전국 조례', () => {
  it('면적에 따라 거리 열이 나뉜 표는 열마다 다른 면적 기준을 쓴다', () => {
    const headline = (area: string) =>
      review('경상북도 안동시 당북동', '판매시설', area, {groundFloors: 3})
        .headline
    expect(headline('1500')).toBe('건축선 3m 이상 · 인접 대지 1.5m 이상')
    expect(headline('2500')).toBe('건축선 3m 이상 · 인접 대지 3m 이상')
    expect(headline('3500')).toBe('건축선 5m 이상 · 인접 대지 3m 이상')
  })

  it("'200㎡ 초과 330㎡ 이하'는 경계의 면적을 원문대로 나눈다", () => {
    const summary = (area: string) =>
      review('충청남도 홍성군 홍성읍', '도축장', area).legalBasis[0]!.summary
    expect(summary('200')[0]).toContain('200㎡ 이하인')
    expect(summary('330')[0]).toContain('200㎡ 초과 330㎡ 이하인')
    expect(summary('331')[0]).toContain('330㎡ 초과인')
  })

  it('같은 이름의 군은 도까지 보고 조례를 고른다', () => {
    const law = (address: string) =>
      review(address, '아파트', '3000').legalBasis[0]!.sourceUrl
    expect(law('강원특별자치도 고성군 간성읍')).not.toBe(
      law('경상남도 고성군 고성읍'),
    )
  })

  it.each([
    ['경상북도 영덕군 영덕읍', '영덕군 건축 조례'],
    ['전남광주통합특별시 영암군 영암읍', '영암군 건축 조례'],
  ])('%s은 2027-01-01 조례를 시행 전부터 쓰고 알린다', (address, law) => {
    const on = (referenceDate: string) =>
      review(address, '판매시설', '1500', {referenceDate})
    const before = on('2026-12-25')
    const after = on('2027-01-01')
    expect(before.applicability).toBe('해당')
    expect(before.headline).toBe(after.headline)
    expect(before.legalBasis[0]!.effectiveFrom).toBe('2027-01-01')
    expect(before.notices[0]).toBe(
      `${law}는 2027-01-01에 시행합니다. 아직 시행 전이지만 이 조례로 판정했습니다.`,
    )
    expect(after.notices.join()).not.toContain('시행 전')
  })
})

describe('사용자 확인을 받아 원문과 다르게 넣은 기준', () => {
  it('거제시 전용주거지역은 인접 대지에서 1m 띄우고 까닭을 안내한다', () => {
    const item = review('경상남도 거제시 고현동', '업무시설', '800', {
      zones: zones('제1종전용주거지역'),
      groundFloors: 2,
    })
    expect(item.headline).toContain('인접 대지 1m 이상')
    expect(item.notices.join()).toContain('사용자 확인에 따라 1m')
  })

  it('속초시 창고는 500㎡부터 3m를 띄운다', () => {
    const headline = (area: string) =>
      review('강원특별자치도 속초시 조양동', '창고시설', area, {
        groundFloors: 1,
      }).headline
    expect(headline('499')).not.toContain('건축선 3m')
    expect(headline('500')).toContain('건축선 3m 이상')
  })

  it.each(['공장', '창고시설'])(
    '울릉군의 %s은 공업지역과 산업단지에서 3m 기준을 빼고, 다른 용도는 그대로 둔다',
    (use) => {
      const headline = (
        zone: string,
        buildingUse = use,
        inIndustrialComplex = false,
      ) =>
        review('경상북도 울릉군 울릉읍', buildingUse, '1500', {
          zones: zones(zone),
          groundFloors: 2,
          inIndustrialComplex,
        }).headline
      expect(headline('자연녹지지역')).toContain('건축선 3m 이상')
      expect(headline('전용공업지역')).toContain('건축선 0.5m 이상')
      expect(headline('일반공업지역')).toContain('건축선 0.5m 이상')
      expect(headline('자연녹지지역', use, true)).toContain('건축선 0.5m 이상')
      expect(headline('일반공업지역', '판매시설')).toContain('건축선 3m 이상')
    },
  )

  it('안양시 다중이용 건축물은 건축선에서 3m, 1만㎡부터 4m를 띄우고 인접 대지는 3m 그대로다', () => {
    const headline = (area: string, use = '종합병원', groundFloors = 5) =>
      review('경기도 안양시 만안구 안양동', use, area, {groundFloors}).headline
    expect(headline('4999')).toContain('건축선 1.5m 이상')
    expect(headline('5000')).toBe('건축선 3m 이상 · 인접 대지 3m 이상')
    expect(headline('9999')).toBe('건축선 3m 이상 · 인접 대지 3m 이상')
    expect(headline('10000')).toBe('건축선 4m 이상 · 인접 대지 3m 이상')
    expect(headline('10000', '판매시설')).toContain('건축선 4m 이상')
    expect(headline('10000', '업무시설')).toContain('건축선 1.5m 이상')
    expect(headline('10000', '업무시설', 16)).toContain('건축선 4m 이상')
  })

  it('보성군은 시행령의 다중이용 건축물 정의로 가르고 보성군에 확인하라고 안내한다', () => {
    const item = (
      use: string,
      groundFloors = 5,
      zone = '제2종일반주거지역',
      area = '6000',
    ) =>
      review('전남광주통합특별시 보성군 보성읍', use, area, {
        groundFloors,
        zones: zones(zone),
      })
    expect(item('업무시설').headline).toBe('건축선 1m 이상 · 인접 대지 1m 이상')
    expect(item('업무시설', 16).headline).toBe(
      '건축선 3m 이상 · 인접 대지 1.5m 이상',
    )
    expect(item('전시장').headline).toBe('건축선 3m 이상 · 인접 대지 1.5m 이상')
    expect(item('종합병원').headline).toBe(
      '건축선 3m 이상 · 인접 대지 1.5m 이상',
    )
    expect(item('종합병원', 5, '일반상업지역').headline).toBe(
      '건축선 3m 이상 · 인접 대지 1m 이상',
    )
    expect(item('운수시설').applicability).toBe('직접판단')
    expect(item('업무시설').applicability).toBe('해당')
    for (const use of ['업무시설', '전시장', '종합병원', '운수시설']) {
      expect(item(use).notices.join()).toContain('보성군에 확인하세요')
    }
    expect(item('아파트').notices.join()).not.toContain('보성군에 확인하세요')
  })
})

describe('건물 배치에 쓸 거리', () => {
  it('두 거리가 정해지면 경계선마다 숫자 하나를 준다', () => {
    const {distances} = review(GIMCHEON, '판매시설', '1100', straddling)
    expect(distances).toEqual([
      {
        boundary: '건축선',
        applicability: '해당',
        cases: [{label: null, meters: '3', text: '3m 이상'}],
      },
      {
        boundary: '인접대지경계선',
        applicability: '해당',
        cases: [{label: null, meters: '2', text: '2m 이상'}],
      },
    ])
  })

  it('조례가 거리를 정하지 않으면 0m로 준다', () => {
    const {distances} = review(GIMCHEON, '공공업무시설', '1100', {
      ...straddling,
      groundFloors: 3,
    })
    expect(distances).toMatchObject(
      ['건축선', '인접대지경계선'].map((boundary) => ({
        boundary,
        applicability: '해당없음',
        cases: [{label: null, meters: '0', text: null}],
      })),
    )
  })

  it('관할 조례를 모르면 0m가 아니라 빈 목록을 준다', () => {
    const {distances} = review(UNCOLLECTED, '판매시설', '1100')
    expect(distances).toMatchObject([
      {applicability: '확인필요', cases: []},
      {applicability: '확인필요', cases: []},
    ])
  })

  it('조건에 따라 갈리면 경우마다 이름과 거리를 준다', () => {
    const {distances} = review(
      '경상북도 안동시 옥동',
      '업무시설',
      '1500',
      commercial,
    )
    const split = distances.find(
      ({applicability}) => applicability === '직접판단',
    )
    expect(split?.cases.length).toBeGreaterThan(1)
    expect(split?.cases.every(({label}) => label !== null)).toBe(true)
  })
})
