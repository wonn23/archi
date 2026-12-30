import {describe, expect, it} from 'vitest'
import type {ReviewSiteService} from '@/common/review/review-site.service'
import type {CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import {OpenSpaceService} from './open-space.service'
import {toOpenSpaceRules} from './utils/to-open-space-rules'

const toRule = (uses: string[], values: Partial<CurrentRule> = {}) =>
  toCurrentRule({
    path: '제29조',
    ...values,
    rule: {
      id: uses.join(),
      quote: '제29조(공개공지 등의 확보)',
      conditions: {
        all: [
          {field: '용도', op: 'in', value: uses},
          {field: '바닥면적', op: '>=', value: '5000'},
        ],
        otherwise: false,
      },
      result: {
        metric: '공개공지면적',
        areaBase: '용도별바닥면적',
        ratio: {kind: '단일', percent: '10'},
        installation: {
          maxPlaces: null,
          minPlaceAreaSqm: null,
          minWidthM: null,
          minPilotiHeightM: null,
        },
        relaxation: null,
        landscapingIncluded: '규정없음',
        notes: [],
        targetNote: null,
      },
    },
  })

// 대상 용도는 시행령이 먼저 정하므로 시행령 규칙은 늘 함께 있다
const DECREE = toRule(['판매시설'], {
  ruleSetId: '1',
  regionCode: '',
  path: '제27조의2',
  sourceTitle: '건축법 시행령',
})

const review = (
  ordinances: CurrentRule[],
  values: {grossFloorArea?: string; siteArea?: string} = {},
) => {
  const site = {
    address: '경상북도 김천시 평화동',
    zones: [{name: '준주거지역', areaSqm: null}],
    unknownZones: [],
    plans: [],
    siteAreaSqm: '2000',
  }
  const service = new OpenSpaceService(
    {getReviewSite: async () => site} as unknown as ReviewSiteService,
    {
      findCurrentRules: async () => [DECREE, ...ordinances],
    } as unknown as RuleQueryService,
  )
  return service.getOpenSpaceReview({
    pnu: '4715010500102980003',
    buildingUse: '판매시설',
    grossFloorArea: '5000',
    referenceDate: '2026-12-28',
    ...values,
  })
}

describe('OpenSpaceService', () => {
  const rules = [toRule(['업무시설']), toRule(['판매시설'])]

  it('같은 조문의 다른 용도는 유지하고 미결 대상의 최소 면적은 내지 않는다', async () => {
    const pending = toRule(['업무시설'], {reviewStatus: '수정필요'})
    const checked = toRule(['판매시설'], {reviewStatus: '확인'})
    expect((await review([pending, checked])).headline).toBe('200㎡ 이상')
    const result = await review([{...checked, reviewStatus: '재검토필요'}])
    expect(result).toMatchObject({
      applicability: '확인필요',
      minimumAreas: [],
      calculation: null,
    })
  })

  it('토지대장 면적으로 최소 면적을 계산하고, 입력한 대지면적이 있으면 그것을 쓴다', async () => {
    expect(await review(rules)).toMatchObject({
      applicability: '해당',
      headline: '200㎡ 이상',
    })
    const entered = await review(rules, {siteArea: '1000'})
    expect(entered.headline).toBe('100㎡ 이상')
  })

  it('근거 조문이 바뀌었으면 확정하지 않는다', async () => {
    const changed = [toRule(['판매시설'], {revision: CHANGED})]
    expect((await review(changed)).applicability).toBe('확인필요')
  })

  it('조례 규칙이 없으면 확인필요다', async () => {
    expect((await review([])).applicability).toBe('확인필요')
  })
})

describe('toOpenSpaceRules', () => {
  it('같은 조문의 설치 대상을 규칙 하나로 모은다', () => {
    const rules = [toRule(['업무시설']), toRule(['판매시설'])]
    const [rule, ...rest] = toOpenSpaceRules(rules, null)
    expect(rest).toEqual([])
    expect(rule?.targets.map(({uses}) => uses)).toEqual([
      ['업무시설'],
      ['판매시설'],
    ])
    expect(rule).not.toHaveProperty('metric')
  })

  it('설치 대상이 없는 조문은 대상을 비워 둔다', () => {
    const rule = toRule(['판매시설'])
    rule.rule.conditions = {all: [], otherwise: false}
    expect(toOpenSpaceRules([rule], null)[0]?.targets).toEqual([])
  })
})
