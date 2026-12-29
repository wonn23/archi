import type {
  HeightRegulationClause,
  RegulationLimitBasis,
  RegulationLimits,
  RegulationZoneLimit,
} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {
  confirmDraft,
  CUSTOM,
  draftErrors,
  type LimitContext,
  newDraft,
  NONE,
  withZone,
} from './limitDraft'
import {foundHeights, foundZones, toMassingLimits} from './massingLimits'

const basis = (maxPercent: string): RegulationLimitBasis => ({
  ruleId: '1',
  authorityLevel: '조례',
  jurisdiction: '가시',
  sourceTitle: '가시 도시계획 조례',
  sourceArticle: '제1조',
  sourceUrl: '',
  sourceText: '',
  effectiveFrom: '2026-01-01',
  maxPercent,
  minPercent: null,
  provisos: [],
  verificationStatus: '원문대조',
  revision: {
    result: '변경없음',
    effectiveFrom: '2026-01-01',
    sourceUrl: null,
    changes: [],
  },
})

const zone = (
  zoningDistrictName: string,
  limitPercent: string,
  over: Partial<RegulationZoneLimit> = {},
): RegulationZoneLimit => ({
  zoningDistrictName,
  status: 'CONFIRMED',
  limitPercent,
  isReferenceOnly: false,
  basis: [basis(limitPercent)],
  reasons: [],
  ...over,
})

const limitsOf = (
  coverage: RegulationZoneLimit[],
  far: RegulationZoneLimit[],
): RegulationLimits => {
  const metric = (
    name: '건폐율' | '용적률',
    zones: RegulationZoneLimit[],
  ): RegulationLimits['metrics'][number] => ({
    metric: name,
    status: zones.length === 1 ? 'CONFIRMED' : 'NEEDS_REVIEW',
    limitPercent: zones.length === 1 ? zones[0]!.limitPercent : null,
    maxAreaSqm: null,
    zones,
  })
  return {
    pnu: '1',
    address: null,
    referenceDate: '2026-12-26',
    status: 'CONFIRMED',
    siteAreaSqm: '1000',
    siteAreaSource: '토지대장',
    metrics: [metric('건폐율', coverage), metric('용적률', far)],
    siteReasons: [],
    mixedZoning: null,
    slivers: [],
    engineVersion: '1',
  }
}

const clause = (
  over: Partial<HeightRegulationClause>,
): HeightRegulationClause => ({
  id: '1',
  title: '가시 도시계획 조례',
  promulgationNo: '1',
  effectiveFrom: '2026-01-01',
  article: '별표 3',
  metric: '최고층수',
  kind: '한도',
  maxFloors: '4',
  maxHeightM: null,
  text: '',
  sourceUrl: '',
  verificationStatus: '초안',
  matchedBy: ['대지의 용도지역: 자연녹지지역'],
  note: null,
  ...over,
})

const context = (over: Partial<LimitContext> = {}): LimitContext => ({
  zones: foundZones(limitsOf([zone('가', '60')], [zone('가', '250')])),
  isManualZone: false,
  floors: [],
  heights: [],
  registeredArea: 1000,
  referenceDate: '2026-12-26',
  ...over,
})

const draft = newDraft('판매시설', null)

describe('상한 확인', () => {
  it('확정된 상한은 그대로 채우고 근거를 남긴다', () => {
    expect(confirmDraft(draft, context())).toMatchObject({
      siteArea: 1000,
      isRegisterArea: true,
      coverage: {value: 60, origin: '확정', source: '가시 도시계획 조례 제1조'},
      far: {value: 250, origin: '확정'},
      floors: null,
      height: null,
    })
  })

  it('걸친 땅은 용도지역을 고르기 전에 시작하지 않고, 고르면 두 값이 함께 채워진다', () => {
    const mixed = context({
      zones: foundZones(
        limitsOf(
          [zone('가', '60'), zone('나', '70')],
          [zone('가', '250'), zone('나', '500')],
        ),
      ),
    })
    expect(confirmDraft(draft, mixed)).toBeNull()
    expect(draftErrors(draft, mixed)).toEqual({
      zone: '적용할 용도지역을 고르세요.',
    })
    expect(confirmDraft(withZone(draft, '나'), mixed)).toMatchObject({
      zone: '나',
      coverage: {value: 70, origin: '참고'},
      far: {value: 500, origin: '참고'},
    })
  })

  it('조건에 따라 갈리면 조건을 고른 뒤에 쓴다', () => {
    const split = context({
      zones: foundZones(
        limitsOf(
          [zone('가', '60')],
          [
            zone('가', '800', {
              candidates: [
                {
                  condition: '도심',
                  limitPercent: '600',
                  sourceArticle: '제2조',
                },
                {
                  condition: '그 밖',
                  limitPercent: '800',
                  sourceArticle: '제2조',
                },
              ],
            }),
          ],
        ),
      ),
    })
    expect(draftErrors(draft, split)).toHaveProperty('far')
    expect(
      confirmDraft({...draft, far: {...draft.far, condition: '도심'}}, split)
        ?.far,
    ).toEqual({
      value: 600,
      origin: '참고',
      source: '가시 도시계획 조례 제2조',
    })
  })

  it('고친 값은 사용자 입력으로 나누고 근거가 없으면 그렇게 적는다', () => {
    const edited = {...draft, far: {...draft.far, value: 300}}
    expect(confirmDraft(edited, context())?.far).toEqual({
      value: 300,
      origin: '직접입력',
      source: '근거 미입력',
    })
    const evidence = {kind: '지구단위계획' as const, memo: '고시 제1호'}
    expect(
      confirmDraft({...edited, far: {...edited.far, evidence}}, context())?.far
        .source,
    ).toBe('지구단위계획 · 고시 제1호')
  })

  it('지운 상한과 100%를 넘는 건폐율로는 시작하지 않는다', () => {
    const coverage = (value: number | null) =>
      draftErrors({...draft, coverage: {...draft.coverage, value}}, context())
        .coverage
    expect(coverage(null)).toBe('건폐율 상한을 입력하세요.')
    expect(coverage(101)).toBe('건폐율은 100%를 넘을 수 없습니다.')
  })
})

describe('층수·높이 상한', () => {
  const only = foundHeights([clause({})], 'maxFloors')

  it('기준이 하나이고 고른 용도지역의 것이면 미리 채운다', () => {
    const zones = foundZones(
      limitsOf(
        [zone('자연녹지지역', '20'), zone('나', '60')],
        [zone('자연녹지지역', '100'), zone('나', '250')],
      ),
    )
    const floorsAt = (name: string) =>
      confirmDraft(withZone(draft, name), context({zones, floors: only}))
        ?.floors?.value
    expect(floorsAt('자연녹지지역')).toBe(4)
    expect(floorsAt('나')).toBeUndefined()
  })

  it('기준이 여럿이거나 조건부이면 모두 보여 주고 대신 고르지 않는다', () => {
    const several = foundHeights(
      [
        clause({matchedBy: []}),
        clause({id: '2', article: '제2조', maxFloors: '3', matchedBy: []}),
      ],
      'maxFloors',
    )
    expect(several.map(({value}) => value)).toEqual([4, 3])
    expect(confirmDraft(draft, context({floors: several}))?.floors).toBeNull()
    const conditional = foundHeights(
      [clause({kind: '조건부한도', matchedBy: []})],
      'maxFloors',
    )
    expect(
      confirmDraft(draft, context({floors: conditional}))?.floors,
    ).toBeNull()
  })

  it('직접 넣거나 비울 수 있다', () => {
    const height = (choice: string, value: number | null) => ({
      ...draft,
      height: {...draft.height, choice, value},
    })
    const confirmed = confirmDraft(height(CUSTOM, 12), context())!
    expect(toMassingLimits(confirmed)).toEqual({
      coverage: 60,
      far: 250,
      floors: null,
      height: 12,
    })
    expect(confirmDraft(height(CUSTOM, null), context())).toBeNull()
    expect(confirmDraft(height(NONE, 12), context())?.height).toBeNull()
  })
})
