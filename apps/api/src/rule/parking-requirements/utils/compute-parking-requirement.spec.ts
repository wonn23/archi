import {describe, expect, it} from 'vitest'
import {PARKING_REQUIREMENT_RULE_SEEDS} from '@/rule/parking-requirements/seed/parking-requirement-rules'
import {
  computeParkingRequirement,
  type ParkingRequirementInput,
} from './compute-parking-requirement'
import type {ParkingRuleData} from './rules'

const RULES: ParkingRuleData[] = PARKING_REQUIREMENT_RULE_SEEDS.map(
  (seed, index) => ({
    ...seed,
    id: String(index + 1),
    verificationStatus: '원문대조',
  }),
)

const GIMCHEON = '경상북도 김천시 평화동'

const run = (input: Partial<ParkingRequirementInput>, rules = RULES) =>
  computeParkingRequirement(
    {
      address: GIMCHEON,
      zoningDistricts: ['제2종일반주거지역'],
      inUrbanOrPlannedArea: true,
      buildingUse: '공공업무시설',
      facilityAreaSqm: '1500',
      referenceDate: '2026-12-23',
      ...input,
    },
    rules,
  )

describe('computeParkingRequirement', () => {
  it.each([
    [
      GIMCHEON,
      10,
      '경상북도 김천시',
      '제17조제1항, 별표 6 제2호',
      '2024-11-14',
    ],
    [
      '강원특별자치도 춘천시 효자동',
      15,
      '강원특별자치도 춘천시',
      '제13조의2제1항, 별표 5 제2호',
      '2026-11-19',
    ],
    [
      '경기도 수원시 장안구 파장동',
      15,
      '경기도 수원시',
      '제14조제1항, 별표 2 제2호',
      '2026-09-30',
    ],
    [
      '부산광역시 해운대구 우동',
      15,
      '부산광역시',
      '제14조, 별표 7 제2호',
      '2026-04-08',
    ],
    [
      '제주특별자치도 제주시 이도이동',
      19,
      '제주특별자치도',
      '제22조제1항, 별표 6 제2호',
      '2026-06-30',
    ],
  ])(
    '%s의 업무시설 1500㎡는 관할 조례로 %d대다',
    (address, minSpaces, jurisdiction, sourceArticle, effectiveFrom) => {
      const result = run({address})
      expect(result).toMatchObject({
        status: '확정',
        minSpaces,
        basisLevel: '조례',
        jurisdiction,
        reasons: [],
      })
      expect(result.evidence[0]).toMatchObject({sourceArticle, effectiveFrom})
      // 비교용 시행령 기준: 1500 ÷ 150
      expect(result.evidence[1]).toMatchObject({
        authorityLevel: '시행령',
        spaces: 10,
      })
    },
  )

  it.each([
    [GIMCHEON, 3],
    ['강원특별자치도 춘천시 효자동', 3],
    ['경기도 수원시 장안구 파장동', 3],
    ['부산광역시 해운대구 우동', 2],
    ['제주특별자치도 제주시 이도이동', 4],
  ])('%s의 단독주택 300㎡는 %d대다', (address, minSpaces) => {
    const result = run({
      address,
      buildingUse: '단독주택',
      facilityAreaSqm: '300',
    })
    expect(result.minSpaces).toBe(minSpaces)
  })

  it('서울은 조례 별표 2로 산출하고, 업무시설은 일반·공공을 나눈다', () => {
    const eunpyeong = {
      address: '서울특별시 은평구 구산동',
      zoningDistricts: ['준주거지역', '제3종일반주거지역'],
      facilityAreaSqm: '1000',
    }
    expect(
      run({...eunpyeong, buildingUse: '제1종 근린생활시설'}),
    ).toMatchObject({status: '확정', minSpaces: 7, jurisdiction: '서울특별시'})
    expect(run({...eunpyeong, buildingUse: '공공업무시설'}).minSpaces).toBe(5)
    expect(run({...eunpyeong, buildingUse: '일반업무시설'}).minSpaces).toBe(10)
    expect(run({...eunpyeong, buildingUse: '업무시설'}).status).toBe('확인필요')
    // 설치제한 지역이 있는 자치구의 상업·준주거지역은 최고한도를 확인해야 한다.
    expect(
      run({
        ...eunpyeong,
        address: '서울특별시 강남구 역삼동',
        buildingUse: '제1종 근린생활시설',
      }).reasons.join(),
    ).toContain('설치제한 지역')
  })

  it('김천은 2,000㎡까지 150㎡당, 초과분은 100㎡당 1대로 누적한다', () => {
    expect(run({facilityAreaSqm: '2000'}).minSpaces).toBe(13)
    const result = run({facilityAreaSqm: '3000'})
    expect(result.minSpaces).toBe(23)
    expect(result.calculation).toContain(
      '2000㎡ ÷ 150㎡ + (3000㎡ − 2000㎡) ÷ 100㎡ = 23.333333333333333333 → 23대',
    )
  })

  it('제주는 같은 용도도 동지역과 읍면지역의 기준이 다르다', () => {
    const area = {facilityAreaSqm: '800'}
    expect(
      run({...area, address: '제주특별자치도 제주시 이도이동'}).minSpaces,
    ).toBe(10)
    expect(
      run({...area, address: '제주특별자치도 제주시 애월읍 애월리'}).minSpaces,
    ).toBe(8)
  })

  it('소수점 0.5 이상은 올리고, 총 1대 미만은 0대로 본다', () => {
    expect(run({facilityAreaSqm: '225'}).minSpaces).toBe(2)
    expect(run({facilityAreaSqm: '224'}).minSpaces).toBe(1)
    expect(run({facilityAreaSqm: '149'}).minSpaces).toBe(0)
  })

  it('계산식과 rawSpaces에는 반올림하지 않은 실제값을 준다', () => {
    // 999 ÷ 400 = 2.4975. 둘째 자리로 반올림하면 2.5가 되어 2대와 어긋나 보인다.
    const result = run({buildingUse: '학생용 기숙사', facilityAreaSqm: '999'})
    expect(result).toMatchObject({minSpaces: 2, rawSpaces: '2.4975'})
    expect(result.calculation).toContain('= 2.4975 → 2대')
    expect(result.evidence[0]!.rawSpaces).toBe('2.4975')
    expect(run({buildingUse: '오피스텔'}).rawSpaces).toBeNull()
  })

  it.each([
    ['공공업무시설', '999.99', '1000'],
    ['일반업무시설', '499.99', '500'],
    ['상점', '999.99', '1000'],
  ])(
    '%s은 %s㎡이면 근린생활시설일 수 있어 확인필요, %s㎡이면 확정이다',
    (buildingUse, small, large) => {
      const result = run({buildingUse, facilityAreaSqm: small})
      expect(result.status).toBe('확인필요')
      expect(result.minSpaces).not.toBeNull()
      expect(result.reasons.join()).toContain('근린생활시설로 분류될 수')
      expect(run({buildingUse, facilityAreaSqm: large}).status).toBe('확정')
    },
  )

  it('관할 조례가 테이블에 없으면 시행령 참고값을 확인필요로 돌려준다', () => {
    const result = run({address: '전라남도 순천시 조례동'})
    expect(result).toMatchObject({
      status: '확인필요',
      minSpaces: 10,
      basisLevel: '시행령',
      jurisdiction: null,
    })
    expect(result.reasons[0]).toContain(
      '관할 주차장 조례가 규칙 테이블에 없습니다',
    )
    expect(result.evidence).toHaveLength(1)
  })

  it('기준일이 확인한 조례 시행본보다 앞이면 그 조례를 쓰지 않는다', () => {
    const result = run({
      address: '경기도 수원시 장안구 파장동',
      referenceDate: '2026-09-29',
    })
    expect(result).toMatchObject({status: '확인필요', basisLevel: '시행령'})
  })

  it('기준일에 맞는 규칙이 하나도 없으면 대수를 비운다', () => {
    expect(run({referenceDate: '2020-01-01'})).toMatchObject({
      status: '확인필요',
      minSpaces: null,
      evidence: [],
    })
  })

  it('새 지자체는 규칙 데이터만 더하면 산출된다', () => {
    const template = RULES.find(
      ({jurisdiction, sourceArticle}) =>
        jurisdiction === '부산광역시' && sourceArticle.endsWith('제11호'),
    )!
    const added: ParkingRuleData = {
      ...template,
      id: 'new',
      jurisdiction: '가상도 가상시',
      formula: {
        kind: '면적구간',
        bands: [{overSqm: '0', baseSpaces: '0', sqmPerSpace: '50'}],
      },
    }
    expect(
      run({address: '가상도 가상시 가상동'}, [...RULES, added]),
    ).toMatchObject({
      status: '확정',
      minSpaces: 30,
      jurisdiction: '가상도 가상시',
    })
  })

  it('폐기한 규칙은 쓰지 않는다', () => {
    const discarded = RULES.map((rule) => ({
      ...rule,
      verificationStatus: '폐기' as const,
    }))
    expect(run({}, discarded).minSpaces).toBeNull()
  })

  it.each(['오피스텔', '아파트', '골프연습장'])(
    '%s은 시설면적으로 정하지 않으므로 대수를 비운다',
    (buildingUse) => {
      const result = run({buildingUse})
      expect(result).toMatchObject({status: '확인필요', minSpaces: null})
      expect(result.evidence[0]!.criteriaText).not.toBe('')
    },
  )

  it('별표에서 뺀 용도는 그 밖의 건축물 기준을 쓴다', () => {
    // 1천㎡ 미만 파출소는 제1종 근린생활시설 바목, 이상은 공공업무시설이다.
    expect(run({buildingUse: '파출소', facilityAreaSqm: '900'})).toMatchObject({
      status: '확정',
      minSpaces: 3,
    })
    expect(
      run({buildingUse: '파출소', facilityAreaSqm: '1200'}).minSpaces,
    ).toBe(8)
    expect(run({buildingUse: '정신병원'}).minSpaces).toBe(5)
  })

  it('세부 용도에 따라 기준이 갈리는 분류만 고르면 확인필요로 둔다', () => {
    const result = run({buildingUse: '방송통신시설'})
    expect(result.status).toBe('확인필요')
    expect(result.reasons.join()).toContain('방송통신시설 방송국')
    // 직접 적힌 분류는 확정하고 예외 용도만 안내한다.
    expect(run({buildingUse: '업무시설'})).toMatchObject({
      status: '확정',
      minSpaces: 10,
    })
    expect(run({buildingUse: '업무시설'}).notices.join()).toContain('오피스텔')
  })

  it('모르는 용도는 그 밖의 건축물로 넘기지 않는다', () => {
    expect(run({buildingUse: '우주정거장'})).toMatchObject({
      status: '확인필요',
      minSpaces: null,
    })
  })

  it('면제 시설은 0대다', () => {
    expect(run({buildingUse: '변전소'})).toMatchObject({
      status: '확정',
      minSpaces: 0,
    })
  })

  it('조례가 정한 관리지역은 설치대상이고, 그 밖의 비도시지역은 확인필요다', () => {
    const rural = {
      address: '경상북도 김천시 봉산면 신리',
      inUrbanOrPlannedArea: false,
    }
    expect(run({...rural, zoningDistricts: ['계획관리지역']}).status).toBe(
      '확정',
    )
    expect(run({...rural, zoningDistricts: ['농림지역']}).status).toBe(
      '확인필요',
    )
    expect(run({...rural, zoningDistricts: []}).status).toBe('확인필요')
    // 조례 제17조제2항 단서
    expect(
      run({
        ...rural,
        zoningDistricts: ['계획관리지역'],
        buildingUse: '창고시설',
        facilityAreaSqm: '900',
      }).reasons.join(),
    ).toContain('1,000㎡ 미만 창고시설')
  })

  it('부산 설치제한 지역의 상업지역은 확인필요다', () => {
    const jung = {
      address: '부산광역시 중구 남포동1가',
      zoningDistricts: ['일반상업지역'],
    }
    expect(run(jung).status).toBe('확인필요')
    expect(run({...jung, facilityAreaSqm: '3000'}).status).toBe('확정')
  })

  it('법정동을 모르면 시행령 참고값만 보여준다', () => {
    expect(run({address: null})).toMatchObject({
      status: '확인필요',
      minSpaces: 10,
    })
  })

  describe('전국 조례의 특이한 기준', () => {
    const MANAGED = {
      zoningDistricts: ['계획관리지역'],
      inUrbanOrPlannedArea: false,
    }

    it("'이상' 구간은 같은 면적부터 시설면적 전체에 적용한다", () => {
      const address = '전남광주통합특별시 순천시 조례동'
      const below = run({
        address,
        buildingUse: '공장',
        facilityAreaSqm: '9999',
      })
      const at = run({address, buildingUse: '공장', facilityAreaSqm: '10000'})
      expect(below.minSpaces).toBe(29)
      expect(at.minSpaces).toBe(22)
      expect(at.calculation).toContain('10000㎡ ÷ 450㎡')
    })

    it('끝수를 1대로 보는 조례는 올림한다', () => {
      const result = run({
        address: '경상남도 의령군 의령읍 서동리',
        buildingUse: '공장',
        facilityAreaSqm: '710',
      })
      expect(result.minSpaces).toBe(3)
      expect(result.calculation).toContain('소수점 이하는 1대로 봄')
      expect(result.evidence[0]?.sourceArticle).toBe('제14조제3항, 별표 8 공장')
    })

    it('시행령 대수의 2분의 1로 정한 조례는 비율을 곱하고 확인필요로 둔다', () => {
      const result = run({
        address: '충청남도 예산군 예산읍 예산리',
        facilityAreaSqm: '3000',
      })
      expect(result.minSpaces).toBe(10)
      expect(result.calculation).toContain('× 1/2')
      expect(result.status).toBe('확인필요')
    })

    it('시행령을 따르는 조례는 조례 조문과 시행령 별표를 함께 근거로 적는다', () => {
      const result = run({address: '강원특별자치도 평창군 평창읍 하리'})
      expect(result.status).toBe('확정')
      expect(result.basisLevel).toBe('조례')
      expect(result.evidence[0]?.sourceArticle).toBe(
        '제12조제2항, 영 별표 1 제2호',
      )
    })

    it.each([
      ['도시지역', {}, 15],
      ['관리지역', MANAGED, 10],
    ])('인천은 %s의 기준을 쓴다', (_, site, spaces) => {
      const result = run({address: '인천광역시 강화군 강화읍', ...site})
      expect(result.minSpaces).toBe(spaces)
      expect(result.status).toBe('확정')
    })

    it('대지가 두 구역에 걸치면 확인필요로 둔다', () => {
      const result = run({
        address: '경상남도 거창군 거창읍 상림리',
        zoningDistricts: ['제2종일반주거지역', '자연녹지지역'],
      })
      expect(result.status).toBe('확인필요')
      expect(result.reasons.join()).toContain('주거상업지역, 주거상업외지역')
    })

    it('같은 이름의 고성군은 도에 따라 다른 조례를 쓴다', () => {
      const titles = ['강원특별자치도', '경상남도'].map(
        (province) => run({address: `${province} 고성군 고성읍`}).evidence[0],
      )
      expect(titles.map((evidence) => evidence?.jurisdiction)).toEqual([
        '강원특별자치도 고성군',
        '경상남도 고성군',
      ])
    })

    it.each([
      ['2026-12-31', '2026-09-23'],
      ['2027-01-01', '2027-01-01'],
    ])('기준일 %s에는 %s 시행본을 쓴다', (referenceDate, effectiveFrom) => {
      const result = run({
        address: '충청북도 청주시 상당구 북문로1가',
        referenceDate,
      })
      expect(result.evidence[0]?.effectiveFrom).toBe(effectiveFrom)
    })

    it('설치기준이 없는 조례의 지역은 시행령 참고값이다', () => {
      const result = run({address: '경상북도 문경시 모전동'})
      expect(result.basisLevel).toBe('시행령')
      expect(result.status).toBe('확인필요')
    })
  })
})
