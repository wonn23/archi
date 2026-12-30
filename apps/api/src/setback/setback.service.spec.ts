import {describe, expect, it, vi} from 'vitest'
import type {ReviewSiteService} from '@/common/review/review-site.service'
import type {CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import {SetbackService} from './setback.service'
import {toSetbackRule} from './utils/to-setback-rule'

const toRule = (metric: string, values: Partial<CurrentRule> = {}) =>
  toCurrentRule({
    ...values,
    rule: {
      id: metric,
      itemKey: '제1호-3',
      quote: '1,000㎡ 이상인 판매시설\n- 3m 이상',
      conditions: {
        all: [
          {field: '용도', op: 'in', value: ['판매시설']},
          {field: '용도바닥면적합계', op: '>=', value: '1000'},
        ],
        otherwise: false,
      },
      result: {
        metric,
        distanceM: '3',
        maxDistanceM: null,
        measuredFrom: '건축물각부분',
        notes: [],
      },
    },
  })

const setup = (
  values: Partial<CurrentRule> = {},
  address = '경상북도 김천시 평화동',
) => {
  const site = {
    address,
    zones: [{name: '준주거지역', areaSqm: null}],
    unknownZones: [],
    plans: [],
    siteAreaSqm: null,
  }
  const rules = ['건축선거리', '인접대지경계선거리'].map((metric) =>
    toRule(metric, values),
  )
  const findCurrentRules = vi.fn(async () => rules)
  const service = new SetbackService(
    {getReviewSite: async () => site} as unknown as ReviewSiteService,
    {findCurrentRules} as unknown as RuleQueryService,
  )
  const review = (grossFloorArea: string) =>
    service.getSetbackReview({
      pnu: '4715010500102980003',
      buildingUse: '판매시설',
      grossFloorArea,
      referenceDate: '2026-12-28',
    })
  return {review, findCurrentRules}
}

describe('SetbackService', () => {
  it('미결 예외가 맞으면 그 밖의 건축물로 대체하지 않고 다른 경계선은 유지한다', async () => {
    const {review, findCurrentRules} = setup()
    const fallback = toRule('건축선거리', {reviewStatus: '확인'})
    fallback.rule.conditions = {all: [], otherwise: true}
    const rows = [
      fallback,
      toRule('건축선거리', {reviewStatus: '수정필요'}),
      toRule('인접대지경계선거리', {reviewStatus: '확인'}),
    ]
    findCurrentRules.mockResolvedValue(rows)
    const result = await review('1000')
    expect(result.distances).toMatchObject([
      {applicability: '확인필요', cases: []},
      {applicability: '해당', cases: [{meters: '3'}]},
    ])
    expect((await review('999')).distances[0]?.applicability).toBe('해당')
  })

  it('조례 규칙으로 띄어야 할 거리를 판정한다', async () => {
    const item = await setup().review('1000')
    expect(item).toMatchObject({applicability: '해당', usesDraftRules: false})
    expect(item.distances.map(({cases}) => cases[0]?.meters)).toEqual([
      '3',
      '3',
    ])
  })

  it('미결 규칙만 있는 경계선은 적용 행이 없어도 해당없음으로 확정하지 않는다', async () => {
    const item = await setup({reviewStatus: '재검토필요'}).review('999')
    expect(item.applicability).toBe('확인필요')
    expect(item.distances.every(({cases}) => cases.length === 0)).toBe(true)
  })

  it('조례가 정한 규모에 못 미치면 해당없음이다', async () => {
    const item = await setup().review('999')
    expect(item.applicability).toBe('해당없음')
  })

  it('조례의 별표가 바뀌었으면 두 경계선의 거리도 확정하지 않는다', async () => {
    const item = await setup({revision: CHANGED}).review('1000')
    expect(item.applicability).toBe('확인필요')
    expect(item.distances.map(({applicability}) => applicability)).toEqual([
      '확인필요',
      '확인필요',
    ])
  })

  it('시행 전부터 쓰기로 한 조례는 그 시행일의 버전으로 읽는다', async () => {
    const {review, findCurrentRules} = setup(
      {effectiveFrom: '2027-01-01'},
      '경상북도 영덕군 영덕읍',
    )
    expect((await review('1000')).applicability).toBe('해당')
    expect(findCurrentRules).toHaveBeenLastCalledWith(
      expect.objectContaining({referenceDate: '2027-01-01'}),
    )
  })
})

describe('toSetbackRule', () => {
  it('인용문을 대상 칸과 기준 칸으로 나누고 조건을 옮긴다', () => {
    const rule = toSetbackRule(toRule('건축선거리'), null, '별표 글')
    expect(rule).toMatchObject({
      boundary: '건축선',
      uses: ['판매시설'],
      excludedUses: [],
      minFloorAreaSqm: '1000',
      maxFloorAreaSqm: null,
      facilityText: '1,000㎡ 이상인 판매시설',
      criteriaText: '- 3m 이상',
      sourceArticle: '별표 4',
      sourceText: '별표 글',
    })
  })
})
