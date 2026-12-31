import type {
  RegulationComparison,
  RegulationLimits,
  RegulationMetricLimit,
  RegulationLimitBasis,
  RegulationZoneLimit,
} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import ReviewGroups from '@/review/components/ReviewGroups'
import LimitSummary from './components/LimitSummary'
import RegulationReviewTable from './components/RegulationReviewTable'
import {limitViews, planRateText, siteAreaText} from './limitPresentation'
import {limitsKey, unchangedLimits} from './regulationLimits.queries'

const comparison = (
  status: RegulationComparison['status'],
  planAreaSqm: string | null = null,
  planPercent: string | null = null,
  marginSqm: string | null = null,
  marginPercentPoint: string | null = null,
): RegulationComparison => ({
  status,
  planAreaSqm,
  planPercent,
  marginSqm,
  marginPercentPoint,
  reasons: [],
})

const district = '제2종일반주거지역'
const zone = (
  limitPercent: string,
  overrides: Partial<RegulationZoneLimit> = {},
): RegulationZoneLimit => ({
  zoningDistrictName: district,
  status: 'CONFIRMED',
  limitPercent,
  isReferenceOnly: false,
  basis: [],
  reasons: [],
  ...overrides,
})
const coverage: RegulationMetricLimit = {
  metric: '건폐율',
  status: 'CONFIRMED',
  limitPercent: '60',
  maxAreaSqm: '600',
  comparison: comparison('기준충족', '550', '55', '50', '5'),
  zones: [zone('60')],
}
const far: RegulationMetricLimit = {
  metric: '용적률',
  status: 'CONFIRMED',
  limitPercent: '200',
  maxAreaSqm: '2000',
  comparison: comparison('기준초과', '2150', '215', '-150', '-15'),
  zones: [zone('200')],
}
const sample: RegulationLimits = {
  pnu: '1138010500101980003',
  address: '예시동',
  referenceDate: '2026-12-26',
  siteAreaSqm: '1000',
  siteAreaSource: '토지대장',
  status: 'CONFIRMED',
  metrics: [coverage, far],
  siteReasons: [],
  mixedZoning: null,
  slivers: [],
  engineVersion: 'test',
}
const summary = (data: RegulationLimits) =>
  renderToStaticMarkup(
    <LimitSummary
      metrics={limitViews(data)}
      parkingValue='3대'
      parkingNote='최소 대수'
    />,
  )
const detail = (data: RegulationLimits) =>
  renderToStaticMarkup(<RegulationReviewTable data={data} />)
const attention = (data: RegulationLimits) =>
  renderToStaticMarkup(
    <ReviewGroups
      groups={[
        {
          title: '용도와 규모',
          entries: [
            {
              key: 'limits',
              title: '건폐율·용적률',
              indicators: limitViews(data),
              children: null,
            },
          ],
        },
      ]}
      sources={[]}
      onSearch={() => {}}
    />,
  )

describe('일반 상한 비교', () => {
  it('요약은 각 상한 비율 아래에 상한 면적을 표시하고 주차대수를 유지한다', () => {
    const html = summary(sample)
    expect(html).toMatch(/건폐율 일반 상한.*60%.*용적률 일반 상한.*200%/)
    expect(html).toContain('3대')
    expect(html).toMatch(/60%.*600㎡.*200%.*2,000㎡/)
  })
  it('두 결과의 수치와 판정은 독립적이고 추가 확인은 초과한 지표만 가리킨다', () => {
    const html = detail(sample)
    expect(html.match(/건폐율·용적률 법적 근거/g)).toHaveLength(1)
    expect(html).toContain('aria-expanded="false"')
    expect(html.indexOf('150㎡ · 15%p 초과')).toBeLessThan(
      html.indexOf('건폐율·용적률 법적 근거'),
    )
    expect(html.indexOf('제77조')).toBeGreaterThan(
      html.indexOf('건폐율·용적률 법적 근거'),
    )
    expect(html).toContain('계획 건축면적')
    expect(html).toContain('1,000㎡ × 60% =')
    expect(html).toContain('50㎡ · 5%p 여유')
    expect(html).toContain('150㎡ · 15%p 초과')
    expect(html.match(/충족·초과는 인허가 판단이 아닙니다/g)).toHaveLength(1)
    const links = attention(sample)
    expect(links).toContain('추가 확인 1건')
    expect(links).toContain('용적률 · 일반 상한 기준 초과')
    expect(links).not.toContain('건폐율 · 일반 상한 기준 충족')
    expect(links).toMatch(/id="review-limits"[^>]*>건폐율·용적률<\/span>/)
    expect(links).not.toMatch(/일반 상한 기준 충족|55%|215%/)
  })
  it.each([undefined, comparison('한도산출')])(
    '구 응답과 계획 미입력은 비율·최대 면적만 표시한다 (%j)',
    (result) => {
      const data = {
        ...sample,
        metrics: sample.metrics.map((m) => ({...m, comparison: result})),
      }
      expect(
        limitViews(data).map((v) => [v.status, v.maximum, v.margin]),
      ).toEqual([
        ['한도 산출', '600', null],
        ['한도 산출', '2000', null],
      ])
      expect(detail(data)).not.toContain('계획 건축면적')
      expect(attention(data)).not.toContain('추가 확인')
    },
  )
  it.each([
    [coverage, comparison('기준충족', '600', '60', '0', '0'), '상한과 동일'],
    [far, comparison('기준충족', '2000', '200', '0', '0'), '상한과 동일'],
    [
      coverage,
      comparison('기준충족', '0', '0', '600', '60'),
      '600㎡ · 60%p 여유',
    ],
    [
      coverage,
      comparison('기준초과', '610', '61', '-10', '-1'),
      '10㎡ · 1%p 초과',
    ],
    [
      far,
      comparison('기준충족', '900', '90', '1100', '110'),
      '1,100㎡ · 110%p 여유',
    ],
    [
      far,
      comparison('기준충족', '1800', '180', '200', '20'),
      '200㎡ · 20%p 여유',
    ],
  ] as const)(
    '계획값과 차이를 API대로 표시한다 (%j, %j)',
    (metric, result, margin) => {
      const view = limitViews({
        ...sample,
        metrics: [{...metric, comparison: result}],
      }).find((v) => v.title === metric.metric)
      expect(view).toMatchObject({
        margin,
        planArea: result.planAreaSqm,
        planRate: result.planPercent,
      })
    },
  )
  it('미세 초과의 부호·정밀도를 보존한다', () => {
    const result = comparison(
      '기준초과',
      '600.0001',
      '60.00001',
      '-0.0001',
      '-0.00001',
    )
    const [view] = limitViews({
      ...sample,
      metrics: [{...coverage, comparison: result}],
    })
    expect(planRateText(view)).toBe('60.00001%')
    expect(view).toMatchObject({
      status: '일반 상한 기준 초과',
      margin: '0.0001㎡ · 0.00001%p 초과',
    })
  })
  it('분모 미확보 시 토지특성을 계산값으로 쓰지 않는다', () => {
    const data = {...sample, siteAreaSqm: null, siteAreaSource: null}
    expect(siteAreaText(data, '1000.4321')).toBe(
      '1,000.4321㎡ (토지특성 참고 · 계산 미사용)',
    )
    expect(limitViews(data)[0]).toMatchObject({
      status: '입력 필요',
      rate: '60',
      maximum: null,
      planRate: null,
      margin: null,
    })
    expect(siteAreaText(sample)).toContain(
      '토지대장 기준 · 법정 제외 면적 미반영',
    )
    expect(
      siteAreaText({
        ...sample,
        siteAreaSqm: '786.1234',
        siteAreaSource: '입력',
      }),
    ).toBe('786.1234㎡ (입력)')
  })
  it('계획값 오류가 발생한 지표의 판정만 지운다', () => {
    expect(
      limitViews(sample, {floorAreaForFar: '산정용 연면적 확인'}).map(
        (v) => v.status,
      ),
    ).toEqual(['일반 상한 기준 충족', '입력 필요'])
    expect(
      limitViews(undefined, {siteArea: '면적 오류'}).map((v) => v.status),
    ).toEqual(['입력 필요', '입력 필요'])
    expect(limitViews(undefined, {}, '조회 실패').map((v) => v.status)).toEqual(
      ['조회 실패', '조회 실패'],
    )
  })
})

describe('공통 안내와 지표별 보류', () => {
  it('서울도심 경계 미확정 시 두 후보를 한 번씩 표시하고 건폐율 비교를 보존한다', () => {
    const candidates = [
      {
        condition: '서울도심',
        limitPercent: '600',
        sourceArticle: '제48조제8호',
      },
      {
        condition: '그 밖의 지역',
        limitPercent: '800',
        sourceArticle: '제48조제8호',
      },
    ]
    const reasons = ['서울도심 경계를 확인하세요.']
    const data: RegulationLimits = {
      ...sample,
      status: 'NEEDS_REVIEW',
      metrics: [
        coverage,
        {
          ...far,
          limitPercent: null,
          comparison: {...comparison('직접판단', '2150', '215'), reasons},
          zones: [zone('800', {referenceKind: '조건별', candidates, reasons})],
        },
      ],
    }
    const [a, b] = limitViews(data)
    expect(a.status).toBe('일반 상한 기준 충족')
    expect(b).toMatchObject({
      status: '직접 판단',
      rate: null,
      maximum: null,
      margin: null,
      headline: '서울도심 600% / 그 밖의 지역 800% · 참고',
    })
    const html = detail(data)
    expect(html.match(/서울도심 경계를 확인하세요/g)).toHaveLength(1)
    expect(html.match(/서울도심 600%/g)).toHaveLength(1)
    expect(html).not.toContain('일반 상한 기준 초과')
    expect(attention(data)).toContain('용적률 · 직접 판단')
  })
  it.each([
    ['연결안됨', '현행 기준 확인 필요(참고)'],
    ['변경됨', '개정 전 참고'],
    ['삭제됨', '개정 전 참고'],
    ['폐지됨', '폐지 전 참고'],
  ] as const)('변경 목록이 비어도 %s 상태를 표시한다', (result, label) => {
    const basis: RegulationLimitBasis = {
      ruleId: '1',
      authorityLevel: '조례',
      jurisdiction: '예시시',
      sourceTitle: '예시시 조례',
      sourceArticle: '제1조',
      sourceUrl: 'https://example.test',
      sourceText: '원문',
      effectiveFrom: '2025-01-01',
      maxPercent: '60',
      minPercent: null,
      provisos: [],
      verificationStatus: '승인',
      revision: {
        result,
        effectiveFrom: result === '연결안됨' ? null : '2026-10-01',
        sourceUrl: null,
        changes: [],
      },
    }
    const data = {
      ...sample,
      metrics: [{...coverage, zones: [zone('60', {basis: [basis]})]}, far],
    }
    const [view] = limitViews(data)
    expect(view).toMatchObject({
      status: '확인 필요',
      maximum: null,
      margin: null,
    })
    expect(view.headline).toContain(label)
    const html = detail(data)
    expect(html).toContain('종전 시행일 2025-01-01')
    expect(html).toContain('법규 기준일 2026-12-26')
    expect(html).not.toContain('일반 상한 기준 충족')
  })
  it.each(['시행령위임범위', '근거충돌', '일반상한'] as const)(
    '확인 필요인 %s에서 유효 지표의 계산만 남긴다',
    (referenceKind) => {
      const data = {
        ...sample,
        metrics: [
          {
            ...coverage,
            comparison: comparison('확인필요', '550'),
            zones: [zone('60', {isReferenceOnly: true, referenceKind})],
          },
          far,
        ],
      }
      const [a, b] = limitViews(data)
      expect(a).toMatchObject({
        status: '확인 필요',
        planArea: '550',
        maximum: null,
        margin: null,
        planRate: null,
      })
      if (referenceKind === '시행령위임범위')
        expect(a.headline).toBe('시행령 위임 범위 60% 이하 · 참고')
      expect(b.status).toBe('일반 상한 기준 초과')
    },
  )
  it('배치 주의만으로 비교를 보류하지 않고 공통 안내를 한 번만 표시한다', () => {
    const data = {
      ...sample,
      siteNotes: [
        '방화벽 구획 확인',
        '방화벽 구획 확인',
        '토지대장 기준 · 법정 제외 면적 미반영',
      ],
    }
    const html = detail(data)
    expect(html.match(/방화벽 구획 확인/g)).toHaveLength(1)
    expect(html.match(/법정 제외 면적 미반영/g)).toHaveLength(1)
    expect(html).toContain('일반 상한 기준 충족')
  })
})

describe('복수 용도지역 참고 정보', () => {
  const mixed = (smallest: string): RegulationLimits => {
    const other = '준주거지역'
    return {
      ...sample,
      siteAreaSqm: '2000',
      mixedZoning: {
        status: 'NEEDS_REVIEW',
        basis: [],
        reasons: ['결정도 확인'],
        siteAreaSqm: '2000',
        registerAreaSqm: '2000',
        parcelGeometryAreaSqm: '2000',
        unassignedPercent: '0',
        overlapPercent: '0',
        areaDiffPercent: '0',
        smallestPart: {zoningDistrictName: other, areaSqm: smallest},
        parts: [district, other].map((zoningDistrictName, i) => ({
          zoningDistrictName,
          areaSqm: i ? smallest : String(2000 - Number(smallest)),
          geometryAreaSqm: i ? smallest : String(2000 - Number(smallest)),
          ratioPercent: String(
            i ? Number(smallest) / 20 : 100 - Number(smallest) / 20,
          ),
          limits: [],
        })),
      },
      siteReasons: ['결정도 확인'],
      metrics: sample.metrics.map((metric) => ({
        ...metric,
        zones: [
          ...metric.zones,
          zone(metric.metric === '건폐율' ? '70' : '400', {
            zoningDistrictName: other,
          }),
        ],
      })),
    }
  }
  it.each(['330', '330.01', '660', '660.01'])(
    '최소 부분 %s㎡는 지역별 참고 정보만 표시한다',
    (area) => {
      const data = mixed(area)
      const html = detail(data)
      expect(
        limitViews(data).every(
          (v) =>
            v.status === '직접 판단' &&
            v.rate === null &&
            v.maximum === null &&
            v.margin === null,
        ),
      ).toBe(true)
      expect(html.match(/추정 최소 부분/g)).toHaveLength(1)
      expect(html.match(/추정 편입면적/g)).toHaveLength(2)
      expect(html.match(/결정도 확인/g)).toHaveLength(1)
      expect(html).not.toMatch(
        /일반 상한 기준 (충족|초과)|가중평균|각각적용|건축면적 상한/,
      )
      expect(html.match(/70% · 일반 상한 참고/g)).toHaveLength(1)
      expect(html).toContain('제94조')
    },
  )
  it('서버가 가중평균한 상한은 참고로 보여 주고 충족 여부는 판정하지 않는다', () => {
    const data = mixed('330')
    data.mixedZoning!.averageLimits = [
      {metric: '건폐율', limitPercent: '61.65', isReferenceOnly: true},
      {metric: '용적률', limitPercent: null, isReferenceOnly: true},
    ]
    const html = detail(data)
    expect(html).toContain('61.65%')
    const text = html.replace(/<[^>]+>/g, '')
    expect(text).toMatch(/용적률\D*한도 확인 필요/)
    expect(html).toContain('건폐율·용적률 법적 근거')
    expect(html).not.toContain('추정 편입면적')
    expect(limitViews(data).map(({status}) => status)).toEqual([
      '직접 판단',
      '직접 판단',
    ])
  })
  it('가중평균은 계산식을 공개하고 법적 근거만 접는다', () => {
    const data = mixed('330')
    data.mixedZoning!.averageLimits = [
      {metric: '건폐율', limitPercent: '61.65', isReferenceOnly: true},
    ]
    data.mixedZoning!.areaLimits = [
      {
        metric: '건폐율',
        totalSqm: '1233',
        parts: [
          {zoningDistrictName: district, maxAreaSqm: '1002'},
          {zoningDistrictName: '준주거지역', maxAreaSqm: '231'},
        ],
      },
    ]
    data.mixedZoning!.parts.forEach((part, i) => {
      part.limits = [
        {
          metric: '건폐율',
          limitPercent: i ? '70' : '60',
          isReferenceOnly: true,
        },
      ]
    })
    data.siteNotes = ['별도 공제 확인', '결정도 확인']
    const html = detail(data)
    expect(html).toContain('1,233㎡')
    expect(summary(data)).toMatch(
      /건폐율 가중평균 상한.*61.65%.*용적률 가중평균 상한.*한도 확인 필요/,
    )
    expect(summary(data)).toMatch(/61.65%.*1,233㎡/)
    expect(summary(data)).not.toMatch(/1,002㎡|231㎡/)
    expect(html).toContain('(1,670㎡ × 60% + 330㎡ × 70%) ÷ 2,000㎡ ≈ 61.65%')
    expect(html).toContain('2,000㎡ × 61.65%')
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toMatch(/1,002㎡|231㎡|지역별 상한 면적|제94조/)
    expect(html.match(/결정도 확인/g)).toHaveLength(1)
    expect(html.match(/role="note"/g)).toHaveLength(1)
    expect(html).toContain('별도 공제 확인')
    expect(limitViews(data)[0]).toMatchObject({
      weightedRate: '61.65',
      zoneRates: undefined,
      margin: null,
    })
  })
  it('개별 적용은 요약에 지역별 비율을, 상세에 지역별 면적만 표시한다', () => {
    const data = mixed('660')
    data.mixedZoning!.areaLimits = [
      {
        metric: '건폐율',
        totalSqm: '1266',
        parts: [
          {zoningDistrictName: district, maxAreaSqm: '804'},
          {zoningDistrictName: '준주거지역', maxAreaSqm: '462'},
        ],
      },
    ]
    data.mixedZoning!.parts.forEach((part, i) => {
      part.limits = [
        {
          metric: '건폐율',
          limitPercent: i ? '70' : '60',
          isReferenceOnly: true,
        },
      ]
    })
    const html = detail(data)
    expect(html).toContain('건폐율·용적률 법적 근거')
    expect(html).toContain('aria-expanded="false"')
    for (const text of ['1,340㎡ × 60%', '660㎡ × 70%', '804㎡', '462㎡'])
      expect(html).toContain(text)
    expect(html).not.toContain('제94조')
    expect(limitViews(data)[0]).toMatchObject({
      maximum: null,
      margin: null,
    })
    data.metrics[0].comparison = comparison('확인필요')
    expect(limitViews(data)[0]).toMatchObject({
      status: '확인 필요',
      rate: null,
      margin: null,
    })
    const pending = unchangedLimits(
      data,
      {pnu: data.pnu},
      {pnu: data.pnu, siteArea: '900'},
    )
    expect(limitViews(pending)[0].zoneRates).toBeUndefined()
    expect(detail(pending!)).not.toContain('1,266㎡')
    expect(html).not.toMatch(/1,266㎡|상한 합계/)
    expect(html).toContain('결정도 확인')
    const top = summary(data)
    expect(top).toMatch(
      /건폐율 용도지역별 상한.*제2종일반주거지역.*60%.*준주거지역.*70%/,
    )
    expect(top).toMatch(/용적률 용도지역별 상한.*확인 필요/)
    expect(top).toMatch(/60%.*804㎡.*70%.*462㎡/)
    expect(top).not.toMatch(/1,266㎡|합계/)
  })
  it('지역별 비교에서 보류 중에도 차이를 남기고 입력이 바뀌면 이전 차이를 지운다', () => {
    const data = mixed('660')
    data.mixedZoning!.areaLimits = [
      {
        metric: '건폐율',
        totalSqm: '1266',
        parts: [],
        review: {
          status: '확인필요',
          planSqm: '1200',
          marginSqm: null,
          rows: [
            {name: district, planSqm: '805', marginSqm: '-1'},
            {name: '준주거지역', planSqm: '395', marginSqm: '67'},
          ],
        },
      },
    ]
    const html = detail(data)
    expect(html).toContain('1㎡ 초과')
    expect(html).toContain('67㎡ 여유')
    expect(html).not.toContain('부적합')
    const next = unchangedLimits(
      data,
      {pnu: data.pnu},
      {pnu: data.pnu, zonePlans: '[{"name":"준주거지역","buildingArea":"0"}]'},
    )!
    expect(limitViews(next)[0]).toMatchObject({
      status: '조회 중',
      review: undefined,
    })
    expect(detail(next)).not.toContain('67㎡ 여유')
  })
  it('가중평균 상한은 일반 상한 판정과 미세한 초과를 함께 표시한다', () => {
    const data = mixed('330')
    data.mixedZoning!.averageLimits = [
      {metric: '건폐율', limitPercent: '61.65', isReferenceOnly: true},
    ]
    data.mixedZoning!.areaLimits = [
      {
        metric: '건폐율',
        totalSqm: '1233',
        parts: [],
        review: {
          status: '부적합',
          planSqm: '1233.0001',
          marginSqm: '-0.0001',
          rows: [],
        },
      },
    ]
    expect(limitViews(data)[0]).toMatchObject({
      status: '부적합',
      margin: '0.0001㎡ 초과',
    })
    expect(detail(data)).toContain('0.0001㎡ 초과')
  })
  it('근접한 면적은 서버가 지정한 최소 부분을 유지한다', () => {
    const data = mixed('330.003')
    const parts = data.mixedZoning!.parts
    parts[0].areaSqm = '1339.993'
    parts.splice(1, 0, {
      ...parts[1],
      areaSqm: '330.004',
      zoningDistrictName: '제1종일반주거지역',
    })
    const html = detail(data)
    expect(html).toContain('330.004㎡')
    expect(html.split('추정 최소 부분')[1]).toContain('330.003㎡')
    expect(html.match(/추정 최소 부분/g)).toHaveLength(1)
  })
  it('도형 실패·최소 부분 미확정 시 추정값을 만들지 않는다', () => {
    const data = mixed('330')
    data.mixedZoning!.smallestPart = null
    expect(detail(data)).not.toContain('추정 최소 부분')
    const failed = {...data, mixedZoning: null, siteReasons: ['도형 조회 실패']}
    const html = detail(failed)
    expect(html).toContain('복수 용도지역')
    expect(html).toContain('도형 조회 실패')
    expect(html).not.toContain('추정 편입면적')
    expect(html).not.toContain('추정 최소 부분')
    expect(html.match(/확인 필요<\/span>/g)?.length).toBeGreaterThanOrEqual(2)
  })
  it('복수 지역에서 조례 미확보 지표를 별도로 보류한다', () => {
    const data = mixed('330')
    data.metrics[1].comparison = comparison('확인필요')
    expect(limitViews(data).map((v) => v.status)).toEqual([
      '직접 판단',
      '확인 필요',
    ])
  })
})

describe('조회 키와 응답 전환', () => {
  const query = {
    pnu: sample.pnu,
    buildingArea: '550',
    floorAreaForFar: '2150',
    grossFloorArea: '2500',
  }
  it.each([
    'pnu',
    'siteArea',
    'buildingArea',
    'floorAreaForFar',
    'grossFloorArea',
    'referenceDate',
  ])('%s 변경으로 조회 키가 바뀐다', (key) => {
    expect(limitsKey(query)).not.toEqual(limitsKey({...query, [key]: '0'}))
  })
  it('필지나 법규 기준일이 바뀌면 이전 조문도 사용하지 않는다', () => {
    expect(unchangedLimits(sample, query, {...query, pnu: '2'})).toBeUndefined()
    expect(
      unchangedLimits(sample, query, {...query, referenceDate: '2026-12-24'}),
    ).toBeUndefined()
    expect(unchangedLimits(sample, query, null)).toBeUndefined()
  })
  it.each([
    [{buildingArea: undefined}, 0],
    [{floorAreaForFar: '900'}, 1],
    [{grossFloorArea: '1900'}, 1],
  ] as const)(
    '계획 수정 시 해당 비교만 지우고 두 지표의 근거를 유지한다 (%j)',
    (edit, index) => {
      const next = unchangedLimits(sample, query, {...query, ...edit})!
      const views = limitViews(next)
      expect(views[index]).toMatchObject({
        status: '조회 중',
        planArea: null,
        planRate: null,
        margin: null,
        maximum: sample.metrics[index].maxAreaSqm,
      })
      expect(next.metrics[index].zones).toBe(sample.metrics[index].zones)
      expect(next.metrics[1 - index]).toBe(sample.metrics[1 - index])
      expect(views[1 - index]).toEqual(limitViews(sample)[1 - index])
      expect(detail(next)).toContain('제77조')
      expect(detail(next)).toContain('제78조')
    },
  )
  it('대지면적이 바뀌면 두 계산과 이전 면적을 비우고 조문은 남긴다', () => {
    const next = unchangedLimits(sample, query, {...query, siteArea: '900'})!
    const html = detail(next)
    expect(siteAreaText(next)).toBe('면적 확인 중')
    expect(html).not.toMatch(/1,000㎡|일반 상한 기준 (충족|초과)|%p/)
    expect(html).toContain('제77조')
    expect(html).toContain('제78조')
    expect(limitViews(next).map(({status}) => status)).toEqual([
      '조회 중',
      '조회 중',
    ])
  })
})
