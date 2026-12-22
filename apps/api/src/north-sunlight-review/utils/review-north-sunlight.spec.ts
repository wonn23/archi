import {describe, expect, it} from 'vitest'
import {BUILDING_ORDINANCE_CLAUSE_SEEDS} from '@/regulation-limits/seed/building-ordinances/clauses'
import {
  type ClauseData,
  maxHeightAt,
  type NorthSunlightInput,
  requiredDistance,
  reviewNorthSunlight,
} from './review-north-sunlight'

// 시드 레코드를 DB에서 읽은 것처럼 쓴다
const CLAUSES: ClauseData[] = BUILDING_ORDINANCE_CLAUSE_SEEDS.map(
  (seed, index) => ({
    ...seed,
    id: String(index + 1),
  }),
)

const review = (overrides: Partial<NorthSunlightInput>) =>
  reviewNorthSunlight({
    address: '경상북도 김천시 평화동',
    zoningDistricts: ['제2종일반주거지역'],
    referenceDate: '2026-12-21',
    buildingHeightM: '14',
    northBoundaryDistanceM: '6',
    floors: null,
    buildingUse: null,
    clauses: CLAUSES,
    ...overrides,
  })

const TWO_TIERS = [
  {
    heightFromM: null,
    heightToM: '10',
    distance: {kind: 'FIXED_M' as const, valueM: '1.5'},
  },
  {
    heightFromM: '10',
    heightToM: null,
    distance: {kind: 'HEIGHT_RATIO' as const, ratio: '1/2'},
  },
]
const THREE_TIERS = [
  {
    heightFromM: null,
    heightToM: '10',
    distance: {kind: 'FIXED_M' as const, valueM: '1.5'},
  },
  {
    heightFromM: '10',
    heightToM: '17',
    distance: {kind: 'FIXED_M' as const, valueM: '5'},
  },
  {
    heightFromM: '17',
    heightToM: null,
    distance: {kind: 'HEIGHT_RATIO' as const, ratio: '1/2'},
  },
]

describe('requiredDistance·maxHeightAt', () => {
  it('두 구간: 10m 이하는 1.5m, 그 위는 높이의 1/2', () => {
    expect(requiredDistance(TWO_TIERS, '8').value.toString()).toBe('1.5')
    expect(requiredDistance(TWO_TIERS, '14').value.toString()).toBe('7')
    expect(maxHeightAt(TWO_TIERS, '6')).toBe('12')
    expect(maxHeightAt(TWO_TIERS, '1')).toBe('0')
  })

  it('세 구간: 14m는 5m, 20m는 10m', () => {
    expect(requiredDistance(THREE_TIERS, '14').value.toString()).toBe('5')
    expect(requiredDistance(THREE_TIERS, '20').value.toString()).toBe('10')
    expect(maxHeightAt(THREE_TIERS, '6')).toBe('17')
    expect(maxHeightAt(THREE_TIERS, '9')).toBe('18')
  })
})

describe('reviewNorthSunlight', () => {
  it('김천 제2종일반주거, 높이 14m, 정북 경계 6m → 필요 7m, 부적합', () => {
    const result = review({})
    expect(result).toMatchObject({
      verdict: 'NON_COMPLIANT',
      jurisdiction: '경상북도 김천시',
      requiredDistanceM: '7',
      actualDistanceM: '6',
      maxHeightAtDistanceM: '12',
    })
    expect(result.evidence[0]).toMatchObject({
      article: '제36조제1항',
      applicability: 'APPLIES',
      calculation: '14m × 1/2 = 7m → 필요 7m, 실제 6m',
    })
    expect(result.notices.join()).toContain('시행령 제86조제1항')
  })

  it('김천 높이 14m, 정북 경계 8m → 적합', () => {
    expect(review({northBoundaryDistanceM: '8'}).verdict).toBe('COMPLIANT')
  })

  it('상업지역이면 해당없음', () => {
    expect(review({zoningDistricts: ['일반상업지역']}).verdict).toBe(
      'NOT_APPLICABLE',
    )
  })

  it('원주 아파트는 3분의 2 단서(조건부한도)를 쓴다: 높이 15m → 필요 10m', () => {
    const base = {
      address: '강원특별자치도 원주시 단계동',
      buildingHeightM: '15',
      northBoundaryDistanceM: '9',
    }
    expect(review({...base, buildingUse: '단독주택'})).toMatchObject({
      verdict: 'COMPLIANT',
      requiredDistanceM: '7.5',
    })
    expect(review({...base, buildingUse: '아파트'})).toMatchObject({
      verdict: 'NON_COMPLIANT',
      requiredDistanceM: '10',
    })
  })

  it('원주 용도를 모르면 아파트 단서 여부에 따라 결과가 갈려 검토필요', () => {
    const result = review({
      address: '강원특별자치도 원주시 단계동',
      buildingHeightM: '15',
      northBoundaryDistanceM: '9',
    })
    expect(result.verdict).toBe('NEEDS_REVIEW')
    expect(result.reasons.join()).toContain('제38조제1항제3호')
  })

  it('충주 높이 20m 이상 공동주택은 높이의 1배, 기존 공동주택 단서(0.6배)는 사실 확인이 필요', () => {
    const base = {
      address: '충청북도 충주시 연수동',
      buildingHeightM: '30',
      buildingUse: '아파트',
    }
    // 1배(30m)도 0.6배(18m)도 못 맞추면 부적합
    expect(review({...base, northBoundaryDistanceM: '15'}).verdict).toBe(
      'NON_COMPLIANT',
    )
    // 1배를 맞추면 적합
    expect(review({...base, northBoundaryDistanceM: '30'})).toMatchObject({
      verdict: 'COMPLIANT',
      requiredDistanceM: '30',
    })
    // 0.6배만 맞추면 단서 해당 여부에 따라 갈림
    expect(review({...base, northBoundaryDistanceM: '20'}).verdict).toBe(
      'NEEDS_REVIEW',
    )
  })

  it('울산 2층·8m 이하 부적합은 재량 면제(재량) 가능성이 있어 검토필요', () => {
    const result = review({
      address: '울산광역시 중구 성안동',
      buildingHeightM: '8',
      floors: '2',
      northBoundaryDistanceM: '1',
    })
    expect(result.verdict).toBe('NEEDS_REVIEW')
    expect(result.reasons.join()).toContain('제55조제4항')
  })

  it('원문 대조 전(초안) 근거면 잠정 판정만 내고 검토필요', () => {
    const result = review({address: '경상북도 구미시 원평동'})
    expect(result).toMatchObject({
      verdict: 'NEEDS_REVIEW',
      provisionalVerdict: 'NON_COMPLIANT',
    })
  })

  it('규칙이 없는 관할이면 검토필요', () => {
    expect(review({address: '전남광주통합특별시 동구 충장로'}).verdict).toBe(
      'NEEDS_REVIEW',
    )
  })
})
