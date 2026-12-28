import type {
  LandCharacteristic,
  LandRegister,
  LandUsePlan,
  RegulationLimits,
} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {NOT_LINKED} from '@/legal/document/utils/provision-revision'
import {REGULATION_LIMIT_RULE_SEEDS} from './seed/regulation-limit-rules'
import {computeRegulationLimits} from './utils/compute-regulation-limits'
import {
  governs,
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  type RegulationLimitRuleData,
} from './utils/rules'
import {toSiteContext, type SiteContext} from './utils/site-context'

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

const KIMCHEON_PNU = '4715010500102980003'

const site = (overrides: Partial<SiteContext> = {}): SiteContext => ({
  pnu: KIMCHEON_PNU,
  address: '경상북도 김천시 평화동',
  siteAreaSqm: '1000',
  zoningDistricts: ['제2종일반주거지역'],
  unknownZones: [],
  inGrowthManagementPlanArea: false,
  siteReasons: [],
  referenceDate: '2026-12-17',
  ...overrides,
})

const coverage = (result: RegulationLimits) => result.metrics[0]!
const floorArea = (result: RegulationLimits) => result.metrics[1]!

const rule = (
  overrides: Partial<RegulationLimitRuleData>,
): RegulationLimitRuleData => ({
  ...SEED_RULES[6]!, // 영 제84조제1항제4호(제2종일반주거지역 건폐율)
  ...overrides,
})

describe('시드 규칙', () => {
  it('시행령은 21개 용도지역 × 건폐율·용적률을 모두 갖고, 조례는 정한 용도지역마다 두 지표를 함께 가지며, 중복이 없다', () => {
    const jurisdictions = new Set(SEED_RULES.map((r) => r.jurisdiction))
    expect(
      SEED_RULES.filter((r) => r.jurisdiction === NATIONAL_JURISDICTION),
    ).toHaveLength(42)
    const decreeZones = new Set(
      SEED_RULES.filter((r) => r.authorityLevel === '시행령').map(
        (r) => r.zoningDistrict,
      ),
    )
    jurisdictions.forEach((jurisdiction) => {
      const rules = SEED_RULES.filter((r) => r.jurisdiction === jurisdiction)
      const zonesOf = (metric: string) =>
        rules
          .filter((r) => r.metric === metric)
          .map((r) => r.zoningDistrict)
          .sort()
      expect(zonesOf('건폐율')).toEqual(zonesOf('용적률'))
      rules.forEach((r) => expect(decreeZones.has(r.zoningDistrict)).toBe(true))
    })
    const keys = SEED_RULES.map((r) =>
      [
        r.metric,
        r.zoningDistrict,
        r.authorityLevel,
        r.jurisdiction,
        r.effectiveFrom,
      ].join('|'),
    )
    expect(new Set(keys).size).toBe(SEED_RULES.length)
  })

  it('조례 수치는 단서 조건이 있는 것을 빼면 모두 시행령 위임 범위 안이다', () => {
    const decree = (r: RegulationLimitRuleData) =>
      SEED_RULES.find(
        (d) =>
          d.authorityLevel === '시행령' &&
          d.metric === r.metric &&
          d.zoningDistrict === r.zoningDistrict,
      )!
    for (const r of SEED_RULES.filter((x) => x.authorityLevel === '조례')) {
      const d = decree(r)
      expect(Number(r.maxPercent)).toBeLessThanOrEqual(Number(d.maxPercent))
      if (d.minPercent)
        expect(Number(r.maxPercent)).toBeGreaterThanOrEqual(
          Number(d.minPercent),
        )
    }
  })
})

describe('computeRegulationLimits', () => {
  it('김천시 제2종일반주거지역 단일 대지는 건폐율 60%·용적률 250%로 확정하고 근거 조문을 붙인다', () => {
    const result = computeRegulationLimits(site(), SEED_RULES)
    expect(result.status).toBe('CONFIRMED')
    expect(coverage(result)).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '60',
      maxAreaSqm: '600',
    })
    expect(floorArea(result)).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '250',
      maxAreaSqm: '2500',
    })
    expect(
      coverage(result).zones[0]!.basis.map(
        (b) => `${b.sourceTitle} ${b.sourceArticle}`,
      ),
    ).toEqual([
      '국토의 계획 및 이용에 관한 법률 시행령 제84조제1항제4호',
      '김천시 도시계획 조례 제59조제4호',
    ])
    expect(
      coverage(result).zones[0]!.basis.map(({jurisdiction}) => jurisdiction),
    ).toEqual(['전국', '경상북도 김천시'])
    expect(floorArea(result).zones[0]!.basis[0]).toMatchObject({
      minPercent: '100',
      maxPercent: '250',
    })
  })

  it('조례가 시행령보다 작으면 조례(엄격한) 값을 쓴다 — 김천시 제1종전용주거지역 건폐율 30%(시행령 50%)', () => {
    const result = computeRegulationLimits(
      site({zoningDistricts: ['제1종전용주거지역']}),
      SEED_RULES,
    )
    expect(coverage(result).limitPercent).toBe('30')
  })

  it('조례 규칙이 없는 지자체는 검토필요이고, 시행령 상한은 참고값으로만 준다', () => {
    // 조례를 쌓아 가도 깨지지 않게 시행령 규칙만 준다.
    const result = computeRegulationLimits(
      site(),
      SEED_RULES.filter((r) => r.authorityLevel === '시행령'),
    )
    expect(coverage(result)).toMatchObject({
      status: 'NEEDS_REVIEW',
      limitPercent: null,
      maxAreaSqm: null,
    })
    expect(coverage(result).zones[0]).toMatchObject({
      limitPercent: '60',
      isReferenceOnly: true,
    })
  })

  it('서울 자치구 주소는 서울특별시 조례로 확정한다(제2종일반주거지역 60%·200%)', () => {
    const result = computeRegulationLimits(
      site({address: '서울특별시 종로구 청운동'}),
      SEED_RULES,
    )
    expect(coverage(result)).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '60',
    })
    expect(floorArea(result)).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '200',
    })
  })

  it('서울 상업지역 용적률은 서울도심 단서를 판별하지 못해 검토필요다', () => {
    const result = computeRegulationLimits(
      site({
        address: '서울특별시 중구 명동1가',
        zoningDistricts: ['일반상업지역'],
      }),
      SEED_RULES,
    )
    expect(coverage(result).status).toBe('CONFIRMED')
    expect(floorArea(result).status).toBe('NEEDS_REVIEW')
    expect(floorArea(result).zones[0]).toMatchObject({
      limitPercent: '800',
      isReferenceOnly: true,
    })
    expect(floorArea(result).zones[0]!.reasons[0]).toContain(
      '서울도심: 600퍼센트',
    )
  })

  it('시행령 규칙도 없으면 검토필요다(규칙 없음은 제한 없음이 아니다)', () => {
    const result = computeRegulationLimits(site(), [])
    expect(coverage(result).status).toBe('NEEDS_REVIEW')
    expect(coverage(result).zones[0]!.limitPercent).toBeNull()
  })

  it('조례 수치가 시행령 상한을 넘으면 수동검토다', () => {
    const rules = [
      rule({}),
      rule({
        id: 'o',
        authorityLevel: '조례',
        jurisdiction: '경상북도 김천시',
        maxPercent: '70',
      }),
    ]
    expect(coverage(computeRegulationLimits(site(), rules))).toMatchObject({
      status: 'MANUAL_REVIEW',
      limitPercent: null,
    })
  })

  it('조례 수치가 시행령 하한보다 작으면 수동검토다(용적률 범위)', () => {
    const decree = SEED_RULES.find(
      (r) => r.sourceArticle === '제85조제1항제4호',
    )!
    const rules = [
      decree,
      {
        ...decree,
        id: 'o',
        authorityLevel: '조례' as const,
        jurisdiction: '경상북도 김천시',
        minPercent: null,
        maxPercent: '90',
      },
    ]
    expect(floorArea(computeRegulationLimits(site(), rules)).status).toBe(
      'MANUAL_REVIEW',
    )
  })

  it('같은 단계의 규칙이 둘이면 수동검토다', () => {
    const rules = [
      ...SEED_RULES,
      rule({
        id: 'dup',
        authorityLevel: '조례',
        jurisdiction: '경상북도 김천시',
        effectiveFrom: '2026-03-01',
        maxPercent: '55',
      }),
    ]
    expect(coverage(computeRegulationLimits(site(), rules)).status).toBe(
      'MANUAL_REVIEW',
    )
  })

  it('폐기 규칙과 다른 지자체 조례는 쓰지 않는다', () => {
    const rules = [
      rule({}),
      rule({
        id: 'discarded',
        authorityLevel: '조례',
        jurisdiction: '경상북도 김천시',
        verificationStatus: '폐기',
      }),
      rule({
        id: 'other',
        authorityLevel: '조례',
        jurisdiction: '서울특별시',
      }),
    ]
    expect(coverage(computeRegulationLimits(site(), rules)).status).toBe(
      'NEEDS_REVIEW',
    )
  })

  it('초안 규칙으로도 계산하고 초안을 썼다고 알린다', () => {
    const rules = SEED_RULES.map((item) => ({
      ...item,
      verificationStatus: '초안' as const,
    }))
    const drafted = computeRegulationLimits(site(), rules)
    const checked = computeRegulationLimits(site(), SEED_RULES)
    expect(coverage(drafted).limitPercent).toBe(coverage(checked).limitPercent)
    expect(drafted.usesDraftRules).toBe(true)
    expect(checked.usesDraftRules).toBe(false)
  })

  it('기준일이 규칙 시행일보다 앞이면 규칙 없음으로 검토필요다', () => {
    const result = computeRegulationLimits(
      site({referenceDate: '2026-01-01'}),
      SEED_RULES,
    )
    expect(coverage(result).status).toBe('NEEDS_REVIEW')
  })

  it('시행령 규칙이 둘이어도 기준일에 시행 중인 것 하나만 쓴다', () => {
    const old = rule({
      id: 'old',
      effectiveFrom: '2020-01-01',
      effectiveTo: '2026-12-02',
    })
    expect(
      coverage(computeRegulationLimits(site(), [...SEED_RULES, old])).status,
    ).toBe('CONFIRMED')
  })

  it('성장관리계획구역이면 단서 조항이 있는 조례 규칙은 참고값·검토필요로 둔다', () => {
    const planned = site({zoningDistricts: ['계획관리지역']})
    expect(
      coverage(computeRegulationLimits(planned, SEED_RULES)),
    ).toMatchObject({status: 'CONFIRMED', limitPercent: '40'})
    const growth = computeRegulationLimits(
      {...planned, inGrowthManagementPlanArea: true},
      SEED_RULES,
    )
    expect(coverage(growth).status).toBe('NEEDS_REVIEW')
    expect(coverage(growth).zones[0]).toMatchObject({
      limitPercent: '40',
      isReferenceOnly: true,
    })
    expect(coverage(growth).zones[0]!.reasons[0]).toContain(
      '성장관리계획구역에서는 50퍼센트 이하',
    )
  })

  it('대지 전체 사유가 있으면 용도지역 한도는 확정이어도 대지 전체는 검토필요다', () => {
    const result = computeRegulationLimits(
      site({siteReasons: ['지구단위계획구역입니다.']}),
      SEED_RULES,
    )
    expect(coverage(result)).toMatchObject({
      status: 'NEEDS_REVIEW',
      limitPercent: null,
    })
    expect(coverage(result).zones[0]).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '60',
    })
  })

  it('용도지역이 없으면 판단불가다', () => {
    expect(
      computeRegulationLimits(site({zoningDistricts: []}), SEED_RULES).status,
    ).toBe('UNDETERMINABLE')
  })

  it('면적은 10진 연산으로 계산한다(부동소수점 오차 없음)', () => {
    expect(
      coverage(
        computeRegulationLimits(site({siteAreaSqm: '5859.6'}), SEED_RULES),
      ).maxAreaSqm,
    ).toBe('3515.76')
    const semi = site({siteAreaSqm: '0.1', zoningDistricts: ['준주거지역']})
    expect(coverage(computeRegulationLimits(semi, SEED_RULES)).maxAreaSqm).toBe(
      '0.07',
    ) // number라면 0.06999999999999999
  })

  it('시행령 규칙은 전국 관할로 둔다', () => {
    expect(
      SEED_RULES.filter((r) => r.authorityLevel === '시행령').every(
        (r) => r.jurisdiction === NATIONAL_JURISDICTION,
      ),
    ).toBe(true)
  })

  it('조례 관할은 주소 앞부분이 낱말 단위로 같아야 한다(김천시가 김천시청동 같은 이름에 걸리지 않음)', () => {
    expect(governs('경상북도 김천시', '경상북도 김천시 평화동')).toBe(true)
    expect(governs('경상북도 김천시', '경상북도 김천시청동')).toBe(false)
    expect(governs('서울특별시', '서울특별시 종로구 청운동')).toBe(true)
  })

  it('주소에서 관할 후보를 앞에서부터 낱말 단위로 만든다', () => {
    expect(jurisdictionCandidates('경기도 수원시 장안구 파장동')).toEqual([
      '경기도',
      '경기도 수원시',
      '경기도 수원시 장안구',
      '경기도 수원시 장안구 파장동',
    ])
  })

  it('광역시 조례는 자치구 주소에도 적용된다', () => {
    const seoul = rule({
      id: 'seoul',
      authorityLevel: '조례',
      jurisdiction: '서울특별시',
      maxPercent: '50',
    })
    const result = computeRegulationLimits(
      site({address: '서울특별시 종로구 청운동'}),
      [rule({}), seoul],
    )
    expect(coverage(result)).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '50',
    })
  })

  it('관할이 겹치면 가장 좁은 관할의 조례를 쓴다', () => {
    const province = rule({
      id: 'province',
      authorityLevel: '조례',
      jurisdiction: '경상북도',
      maxPercent: '50',
    })
    const city = rule({
      id: 'city',
      authorityLevel: '조례',
      jurisdiction: '경상북도 김천시',
      maxPercent: '55',
    })
    expect(
      coverage(computeRegulationLimits(site(), [rule({}), province, city])),
    ).toMatchObject({status: 'CONFIRMED', limitPercent: '55'})
  })
})

const plan = (
  prposAreaDstrcCodeNm: string,
  prposAreaDstrcCode: string,
  cnflcAt: LandUsePlan['cnflcAt'] = '1',
) =>
  ({
    pnu: KIMCHEON_PNU,
    cnflcAt,
    prposAreaDstrcCode,
    prposAreaDstrcCodeNm,
    ldCodeNm: '경상북도 김천시 평화동',
  }) as LandUsePlan
const register = (lndpclAr: string) =>
  ({pnu: KIMCHEON_PNU, lndpclAr}) as LandRegister

describe('toSiteContext', () => {
  // 2026-12-17 브이월드 토지이용계획 실제 응답(김천 평화동 298-3). 세분 용도지역 없이 도시지역만 온다.
  const KIMCHEON_PLANS = [
    plan('가축사육제한구역', 'UMZ100'),
    plan('상대보호구역', 'UOA120'),
    plan('도시지역', 'UQA001'),
    plan('공공청사', 'UQV200'),
  ]
  // 토지이음에서 확인한 용도지역(제2종일반주거지역·준주거지역). 토지특성 응답은 실제로 받아 보지 않았다.
  const KIMCHEON_CHARACTERISTIC = {
    pnu: KIMCHEON_PNU,
    prposArea1Nm: '제2종일반주거지역',
    prposArea2Nm: '준주거지역',
  } as LandCharacteristic

  it('김천 평화동 298-3: 용도지역은 토지특성에서 읽고, 용도지역 혼재와 도시·군계획시설(UQV200) 부지를 검토필요 사유로 남긴다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      KIMCHEON_PLANS,
      KIMCHEON_CHARACTERISTIC,
      register('5859.6'),
      '2026-12-17',
    )
    expect(context).toMatchObject({
      address: '경상북도 김천시 평화동',
      siteAreaSqm: '5859.6',
      zoningDistricts: ['제2종일반주거지역', '준주거지역'],
      inGrowthManagementPlanArea: false,
    })
    expect(context.siteReasons[0]).toContain('도시·군계획시설(공공청사)')

    const result = computeRegulationLimits(context, SEED_RULES)
    expect(result.siteReasons.join()).toContain('둘 이상의 용도지역')
    expect(result.status).toBe('NEEDS_REVIEW')
    expect(
      coverage(result).zones.map((z) => [
        z.zoningDistrictName,
        z.status,
        z.limitPercent,
      ]),
    ).toEqual([
      ['제2종일반주거지역', 'CONFIRMED', '60'],
      ['준주거지역', 'CONFIRMED', '70'],
    ])
    expect(floorArea(result).zones.map((z) => z.limitPercent)).toEqual([
      '250',
      '500',
    ])
  })

  it('토지특성이 없고 토지이용계획에 도시지역만 있으면 용도지역을 찾지 못해 판단불가다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      KIMCHEON_PLANS,
      null,
      null,
      '2026-12-17',
    )
    expect(context.zoningDistricts).toEqual([])
    const result = computeRegulationLimits(context, SEED_RULES)
    expect(result.status).toBe('UNDETERMINABLE')
    expect(result.siteReasons[0]).toBe(
      '대지에 걸린 용도지역을 찾지 못했습니다.',
    )
  })

  it('토지이용계획의 접합(3)은 대지에 걸린 것으로 보지 않는다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      [
        plan('제2종일반주거지역', 'UQA122'),
        plan('일반상업지역', 'UQA220', '3'),
        plan('중로2류(폭 15M~20M)', 'UQS112', '3'),
      ],
      null,
      null,
      '2026-12-17',
    )
    expect(context.zoningDistricts).toEqual(['제2종일반주거지역'])
    expect(context.siteReasons).toEqual([])
  })

  it('토지특성과 토지이용계획의 용도지역을 합치고 중복은 하나로 본다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      [
        plan('제2종일반주거지역', 'UQA122', '2'),
        plan('준주거지역', 'UQA130', '2'),
      ],
      {
        pnu: KIMCHEON_PNU,
        prposArea1Nm: '제2종일반주거지역',
        prposArea2Nm: '지정되지않음',
      } as LandCharacteristic,
      null,
      '2026-12-17',
    )
    expect(context.zoningDistricts).toEqual(['제2종일반주거지역', '준주거지역'])
  })

  it('지구단위계획구역·성장관리계획구역·방화지구를 읽는다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      [
        plan('계획관리지역', 'UQA310'),
        plan('성장관리계획구역', 'UQQ800'),
        plan('지구단위계획구역', 'UQQ300'),
        plan('방화지구', 'UQB300'),
      ],
      null,
      null,
      '2026-12-17',
    )
    expect(context.inGrowthManagementPlanArea).toBe(true)
    expect(context.siteReasons.join('\n')).toMatch(/지구단위계획구역/)
    expect(context.siteNotes?.join()).toMatch(/방화지구/)
    expect(context.siteAreaSqm).toBeNull()
  })

  it('해석하지 못한 용도지역 표기는 사유로 남기고, 상위 구분(도시지역 등)은 무시한다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      [
        plan('도시지역', 'UQA001'),
        plan('주거지역', 'UQA100'),
        plan('제2종 일반주거지역', 'UQA122'),
        plan('특수주거지역', 'UQA999'),
      ],
      null,
      null,
      '2026-12-17',
    )
    expect(context.zoningDistricts).toEqual(['제2종일반주거지역'])
    expect(context.siteReasons).toEqual([
      '해석하지 못한 용도지역 표기가 있습니다: 특수주거지역',
    ])
  })

  it('다른 법의 "…지역"은 해석하지 못한 용도지역으로 보지 않는다', () => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      [
        plan('제1종일반주거지역', 'UQA121'),
        plan('도시교통정비지역', 'UII100'),
        plan('역사문화환경보존지역', 'UOC800'),
      ],
      null,
      null,
      '2026-12-17',
    )
    expect(context.zoningDistricts).toEqual(['제1종일반주거지역'])
    expect(context.siteReasons).toEqual([])
  })

  it.each(['', '0', '0.00'])(
    '토지대장 면적이 %j이면 모르는 것으로 보고 null로 둔다',
    (area) => {
      expect(
        toSiteContext(KIMCHEON_PNU, [], null, register(area), '2026-12-17')
          .siteAreaSqm,
      ).toBeNull()
    },
  )
})

describe('근거 조문의 개정', () => {
  const kimcheonCoverage = SEED_RULES.find(
    (r) =>
      r.jurisdiction === '경상북도 김천시' &&
      r.metric === '건폐율' &&
      r.zoningDistrict === '제2종일반주거지역',
  )!
  const compute = (revision: RegulationLimitRuleData['revision']) =>
    coverage(
      computeRegulationLimits(
        site(),
        SEED_RULES.map((r) => (r === kimcheonCoverage ? {...r, revision} : r)),
      ),
    )
  const revised = {
    effectiveFrom: '2027-03-01',
    sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=9',
  }
  const change = (article: string) => ({
    article,
    previousText: '옛 글',
    currentText: '새 글',
  })

  it('바뀌었으면 기존 수치를 참고값으로 두고 검토필요와 이유를 준다', () => {
    const revision = {
      ...revised,
      result: '변경됨' as const,
      changes: [change('제59조제4호')],
    }
    const result = compute(revision)
    expect(result).toMatchObject({status: 'NEEDS_REVIEW', limitPercent: null})
    expect(result.zones[0]).toMatchObject({
      status: 'NEEDS_REVIEW',
      limitPercent: '60',
      isReferenceOnly: true,
      reasons: [
        '김천시 도시계획 조례 제59조제4호가 2027-03-01 시행본에서 바뀌었습니다. 새 조문을 확인해야 합니다.',
      ],
    })
    expect(result.zones[0]!.basis[1]!.revision).toEqual(revision)
  })

  it('상위 조문만 바뀌었으면 어디가 바뀌었는지 적는다', () => {
    const result = compute({
      ...revised,
      result: '변경됨',
      changes: [change('제59조')],
    })
    expect(result.zones[0]!.reasons).toEqual([
      '김천시 도시계획 조례 제59조제4호의 상위 조문(제59조)이 2027-03-01 시행본에서 바뀌었습니다. 새 조문을 확인해야 합니다.',
    ])
  })

  it('하위 목만 바뀌었으면 하위 조문이라고 적는다', () => {
    const result = compute({
      ...revised,
      result: '변경됨',
      changes: [change('제59조제4호가목')],
    })
    expect(result.zones[0]!.reasons).toEqual([
      '김천시 도시계획 조례 제59조제4호의 하위 조문(제59조제4호가목)이 2027-03-01 시행본에서 바뀌었습니다. 새 조문을 확인해야 합니다.',
    ])
  })

  it('삭제됐으면 참고값으로 둔다', () => {
    const result = compute({...revised, result: '삭제됨', changes: []})
    expect(result.zones[0]).toMatchObject({
      status: 'NEEDS_REVIEW',
      limitPercent: '60',
      isReferenceOnly: true,
    })
  })

  it('조례가 폐지됐으면 확정하지 않고 폐지 전 수치를 참고값으로 준다', () => {
    const result = compute({...revised, result: '폐지됨', changes: []})
    expect(result).toMatchObject({status: 'NEEDS_REVIEW', limitPercent: null})
    expect(result.zones[0]).toMatchObject({
      limitPercent: '60',
      isReferenceOnly: true,
      reasons: [
        '김천시 도시계획 조례: 2027-03-01에 폐지됐습니다. 대신 적용할 규정을 확인해야 합니다. 표시한 수치는 폐지 전 기준입니다.',
      ],
    })
  })

  it('시행본의 조문이 그대로면 비교한다', () => {
    expect(
      compute({...revised, result: '변경없음', changes: []}),
    ).toMatchObject({status: 'CONFIRMED', limitPercent: '60'})
  })
  it('연결되지 않은 규칙은 종전값만 보여 준다', () => {
    expect(compute(NOT_LINKED)).toMatchObject({
      status: 'NEEDS_REVIEW',
      limitPercent: null,
      comparison: {status: '확인필요'},
      zones: [
        {
          limitPercent: '60',
          referenceKind: '개정미검증',
          isReferenceOnly: true,
        },
      ],
    })
  })
})

describe('일반 상한 비교와 보류 사유', () => {
  const seoul = site({address: '서울특별시 중구 명동1가'})
  const compare = (buildingArea?: string, floorAreaForFar?: string) =>
    computeRegulationLimits(seoul, SEED_RULES, null, null, {
      buildingArea,
      floorAreaForFar,
    }).metrics.map((m) => m.comparison!)
  it('두 지표의 기준 충족과 초과를 독립적으로 계산한다', () => {
    expect(compare('550', '2150')).toMatchObject([
      {
        status: '기준충족',
        planPercent: '55',
        marginSqm: '50',
        marginPercentPoint: '5',
      },
      {
        status: '기준초과',
        planPercent: '215',
        marginSqm: '-150',
        marginPercentPoint: '-15',
      },
    ])
    expect(compare()).toMatchObject([
      {status: '한도산출', planPercent: null},
      {status: '한도산출', planAreaSqm: null},
    ])
    expect(compare('0')).toMatchObject([
      {status: '기준충족', planPercent: '0'},
      {status: '한도산출'},
    ])
    expect(compare(undefined, '1800')).toMatchObject([
      {status: '한도산출'},
      {status: '기준충족', planPercent: '180'},
    ])
    expect(
      compare('600', '2000').every(
        (m) => m.status === '기준충족' && m.marginSqm === '0',
      ),
    ).toBe(true)
    expect(compare('600.0001', '900')).toMatchObject([
      {
        status: '기준초과',
        marginSqm: '-0.0001',
        marginPercentPoint: '-0.00001',
      },
      {status: '기준충족', planPercent: '90'},
    ])
    expect(compare('610')[0]).toMatchObject({
      planPercent: '61',
      marginSqm: '-10',
    })
  })
  it('대지면적 미확보와 경계 미확인, 단순 면적 수정은 다르다', () => {
    const compute = (context: SiteContext, area: string | null) =>
      computeRegulationLimits(context, SEED_RULES, null, area, {
        buildingArea: '550',
      }).metrics[0]
    expect(compute({...seoul, siteAreaSqm: null}, null)).toMatchObject({
      limitPercent: '60',
      maxAreaSqm: null,
      comparison: {status: '입력필요', planPercent: null},
    })
    expect(compute({...seoul, uncertainArea: true}, '500')).toMatchObject({
      limitPercent: null,
      maxAreaSqm: null,
      comparison: {status: '확인필요', planPercent: null, planAreaSqm: '550'},
    })
    expect(compute(seoul, '500')?.comparison?.status).toBe('기준초과')
  })
  it('서울도심 경계 미확인 시 조건·비율·조문을 모두 남긴다', () => {
    const result = computeRegulationLimits(
      {...seoul, zoningDistricts: ['일반상업지역']},
      SEED_RULES,
      null,
      null,
      {buildingArea: '550', floorAreaForFar: '2150'},
    )
    expect(coverage(result).comparison?.status).toBe('기준충족')
    expect(floorArea(result)).toMatchObject({
      limitPercent: null,
      comparison: {status: '직접판단', marginSqm: null},
      zones: [
        {
          referenceKind: '조건별',
          candidates: [
            {
              condition: '서울도심',
              limitPercent: '600',
              sourceArticle: '제48조제8호',
            },
            {condition: '그 밖의 지역', limitPercent: '800'},
          ],
        },
      ],
    })
  })
  it('부산 대지면적 단서는 입력 대지면적의 정확한 경계로 비교한다', () => {
    const busan = {...seoul, address: '부산광역시 동구'}
    expect(
      floorArea(computeRegulationLimits(busan, SEED_RULES)).limitPercent,
    ).toBe('220')
    expect(
      floorArea(computeRegulationLimits(busan, SEED_RULES, null, '1000.0001'))
        .limitPercent,
    ).toBe('200')
  })
  const review = (
    district: string,
    name: string,
    conflict: LandUsePlan['cnflcAt'] = '1',
    code = 'UQB300',
  ) => {
    const context = toSiteContext(
      KIMCHEON_PNU,
      [plan(district, 'UQA122'), plan(name, code, conflict)],
      null,
      register('1000'),
      '2026-12-26',
    )
    const rules = SEED_RULES.map((r) => ({
      ...r,
      conditionFlag: null,
      provisos: [],
    }))
    return computeRegulationLimits(context, rules, null, null, {
      buildingArea: '0',
      floorAreaForFar: '0',
    })
  }
  it.each([
    ['제2종일반주거지역', '방재지구', '기준충족', '직접판단'],
    ['자연녹지지역', '방재지구', '직접판단', '기준충족'],
    ['제2종일반주거지역', '취락지구', '직접판단', '기준충족'],
    ['준주거지역', '방화지구', '직접판단', '기준충족'],
    ['일반공업지역', '일반산업단지', '직접판단', '기준충족'],
    ['자연녹지지역', '개발진흥지구', '직접판단', '기준충족'],
    ['일반공업지역', '농공단지', '직접판단', '기준충족'],
    ['계획관리지역', '농공단지', '직접판단', '직접판단'],
    ['계획관리지역', '개발진흥지구', '직접판단', '직접판단'],
    ['계획관리지역', '성장관리계획구역', '확인필요', '확인필요'],
    ['제2종일반주거지역', '지구단위계획구역', '확인필요', '확인필요'],
    ['제2종일반주거지역', '개발제한구역', '확인필요', '확인필요'],
  ])('%s의 %s에서 영향 지표만 보류한다', (zone, name, bcr, far) => {
    expect(review(zone, name).metrics.map((m) => m.comparison?.status)).toEqual(
      [bcr, far],
    )
  })
  it('생산관리지역 용적률은 성장관리계획 완화 대상으로 안내하지 않는다', () => {
    expect(
      floorArea(
        review('생산관리지역', '성장관리계획구역'),
      ).comparison?.reasons.join(),
    ).not.toContain('완화')
  })
  it.each(['고도지구', '방화지구'])(
    '%s 일부 저촉은 배치를 안내한다',
    (name) => {
      const result = review('제2종일반주거지역', name, '2')
      expect(result.siteNotes?.join()).toContain('배치도')
      expect(
        result.metrics.every((m) => m.comparison?.status === '기준충족'),
      ).toBe(true)
    },
  )
  it('도로 접합과 시설 편입을 구분한다', () => {
    expect(review('제2종일반주거지역', '도로', '3', 'UQS100').status).toBe(
      'CONFIRMED',
    )
    for (const m of review('제2종일반주거지역', '도로', '2', 'UQS100').metrics)
      expect(m).toMatchObject({
        limitPercent: null,
        maxAreaSqm: null,
        comparison: {planPercent: null, status: '확인필요'},
      })
  })
  it('녹지와 경관지구 중첩은 별도 확인하고 분모를 임의 공제하지 않는다', () => {
    const result = review('자연녹지지역', '경관지구', '2')
    expect(result.siteReasons.join()).toContain('18-0606')
    expect(result.siteAreaSqm).toBe('1000')
    expect(result.metrics[0]?.comparison?.status).toBe('확인필요')
  })
})

it('시장정비사업구역 적용제외 단서가 실제 계획에 걸린 지표만 보류한다', () => {
  const context = site({plans: [plan('시장정비사업구역', 'UQQ000')]})
  const rules = SEED_RULES.map((r) =>
    r.metric === '건폐율' && r.authorityLevel === '조례'
      ? {
          ...r,
          provisos: [
            {
              condition: '시장정비사업구역',
              kind: '적용제외' as const,
              sourceText: '시장정비사업구역 제외',
              maxPercent: null,
            },
          ],
        }
      : r,
  )
  const result = computeRegulationLimits(context, rules)
  expect(coverage(result).comparison?.status).toBe('직접판단')
  expect(coverage(result).comparison?.reasons.join()).toContain('적용제외')
  expect(floorArea(result).comparison?.status).toBe('한도산출')
})
it('서울 학교이적지는 예외를 확인하고 제51조 신청일은 추정하지 않는다', () => {
  const context = site({
    address: '서울특별시 중구',
    plans: [plan('학교이적지', 'UQQ000')],
  })
  const result = computeRegulationLimits(context, SEED_RULES, null, null, {
    floorAreaForFar: '2150',
  })
  expect(result.siteNotes?.join()).toContain('2028-05-18까지')
  expect(result.metrics.map((m) => m.comparison?.status)).toEqual([
    '확인필요',
    '확인필요',
  ])
  expect(floorArea(result).limitPercent).toBeNull()
})

it('청운동의 도시자연공원구역은 자연공원으로 분류하지 않고 건축선 저촉은 공제 범위를 확인한다', () => {
  const context = toSiteContext(
    '1111010100100890025',
    [
      plan('자연녹지지역', 'UQA430'),
      plan('도시자연공원구역', 'UQQ810'),
      plan('건축선', 'ZA0013', '2'),
    ].map((row) => ({
      ...row,
      pnu: '1111010100100890025',
      ldCodeNm: '서울특별시 종로구 청운동',
    })),
    null,
    null,
    '2026-12-26',
  )
  const result = computeRegulationLimits(context, SEED_RULES, null, '376.9', {
    buildingArea: '50',
  })
  expect(result.siteReasons.join()).toContain('도시자연공원구역')
  expect(result.siteReasons.join()).toContain('건축선')
  expect(coverage(result).comparison).toMatchObject({
    status: '확인필요',
    planPercent: null,
    reasons: [],
  })
})

describe('조례 시행본별 단서', () => {
  it('울진군은 12월 18일 시행본부터 개정 단서를 연결하고 성장관리계획 상한은 자동 적용하지 않는다', () => {
    const result = (
      referenceDate: string,
      inGrowthManagementPlanArea = false,
    ) =>
      computeRegulationLimits(
        site({
          address: '경상북도 울진군',
          zoningDistricts: ['계획관리지역'],
          referenceDate,
          inGrowthManagementPlanArea,
        }),
        SEED_RULES,
      )
    for (const [day, serial] of [
      ['2026-12-17', '1807053'],
      ['2026-12-18', '2198341'],
    ] as const) {
      const {metrics} = result(day)
      expect(metrics.map((m) => m.limitPercent)).toEqual(['40', '100'])
      for (const m of metrics)
        expect(
          m.zones[0]?.basis.some((b) => b.sourceUrl?.endsWith(serial)),
        ).toBe(true)
    }
    expect(
      result('2026-12-18', true).metrics.map((m) => m.limitPercent),
    ).toEqual([null, null])
  })
  it('영천시 생산관리지역의 성장관리계획 확인과 울산 준주거지역의 주택 조건은 해당 지표만 보류한다', () => {
    const review = (
      address: string,
      zoningDistricts: SiteContext['zoningDistricts'],
    ) =>
      computeRegulationLimits(
        site({address, zoningDistricts}),
        SEED_RULES,
      ).metrics.map((m) => m.status)
    expect(review('경상북도 영천시', ['생산관리지역'])).toEqual([
      'NEEDS_REVIEW',
      'CONFIRMED',
    ])
    expect(review('울산광역시 남구', ['준주거지역'])).toEqual([
      'CONFIRMED',
      'NEEDS_REVIEW',
    ])
  })
})
