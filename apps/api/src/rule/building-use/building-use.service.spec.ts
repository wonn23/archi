import {describe, expect, it} from 'vitest'
import type {ReviewSiteService} from '@/common/review/review-site.service'
import type {LawProvision, LawQueryService} from '@/law/law-query.service'
import type {CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import {BuildingUseService} from './building-use.service'
import {
  PLANNING_DECREE_PROVISIONS,
  USE_CLASSES_TEXT,
} from './utils/decree.fixtures'
import {isPlanOrdinance} from './utils/ordinance-annexes'

const ZONE = '제2종일반주거지역'
const PLANNING = '국토의 계획 및 이용에 관한 법률 시행령'

const toLaw = (name: string, regionCode = '') => ({
  law: {name, regionCode},
  version: {id: name, name, effectiveDate: '2026-12-03'},
  sourceUrl: `https://example.test/${name}`,
})

const toProvision = (values: Partial<LawProvision>): LawProvision => ({
  textId: '1',
  path: '',
  title: '',
  body: '',
  items: [],
  files: [],
  ...values,
})

const ARTICLE = toProvision({
  path: '제71조',
  items: Object.entries(PLANNING_DECREE_PROVISIONS)
    .filter(([path]) => path.startsWith('제71조'))
    .map(([path, text]) => ({path: path.replace('제71조', ''), text})),
})

const DECREE_PROVISIONS: Record<string, LawProvision[]> = {
  [PLANNING]: [
    ARTICLE,
    ...Object.entries(PLANNING_DECREE_PROVISIONS).map(([path, body]) =>
      toProvision({path, body}),
    ),
  ],
  '건축법 시행령': [toProvision({path: '별표 1', body: USE_CLASSES_TEXT})],
}

const OWN_ANNEX = toProvision({
  path: '별표 5',
  title: `${ZONE}안에서 건축할 수 있는 건축물`,
})

const toRule = (values: Partial<CurrentRule> = {}) =>
  toCurrentRule({
    regionCode: '',
    path: '별표 5',
    sourceTitle: PLANNING,
    ...values,
    rule: {
      conditions: {
        all: [{field: '용도지역', op: '=', value: ZONE}],
        otherwise: false,
      },
    },
  })

const review = (
  buildingUse: string,
  options: {rules?: CurrentRule[]; annexes?: LawProvision[]} = {},
) => {
  const {rules = [toRule()], annexes = [OWN_ANNEX]} = options
  const site = {
    address: '경상북도 김천시 평화동',
    zones: [{name: ZONE, areaSqm: null}],
    unknownZones: [],
    plans: [],
    siteAreaSqm: '500',
  }
  const laws = {
    findCurrentLaws: async ({kind}: {kind: string}) =>
      kind === '법령'
        ? [toLaw(PLANNING), toLaw('건축법 시행령')]
        : [toLaw('김천시 도시계획 조례', '47150')],
    findProvisions: async (id: string, paths?: string[]) =>
      (DECREE_PROVISIONS[id] ?? annexes).filter(
        ({path}) => !paths || paths.includes(path),
      ),
  }
  const service = new BuildingUseService(
    {getReviewSite: async () => site} as unknown as ReviewSiteService,
    laws as unknown as LawQueryService,
    {findCurrentRules: async () => rules} as unknown as RuleQueryService,
  )
  return service.getBuildingUseReview({
    pnu: '4715010500102980003',
    buildingUse,
    floorArea: '400',
    groundFloors: '3',
    referenceDate: '2026-12-28',
  })
}

describe('BuildingUseService', () => {
  it('같은 용도지역도 해당하는 용도분류의 검수만 적용한다', async () => {
    const pending = toRule({reviewStatus: '판단보류'})
    pending.rule.conditions.all.push({
      field: '용도분류',
      op: 'in',
      value: ['2'],
    })
    const rules = [toRule({reviewStatus: '확인'}), pending]
    expect((await review('단독주택', {rules})).applicability).toBe('적합')
    expect((await review('아파트', {rules})).applicability).toBe('확인필요')
  })

  it('시행령 별표가 허용한 용도는 적합이다', async () => {
    const item = await review('단독주택')
    expect(item).toMatchObject({applicability: '적합', usesDraftRules: false})
    expect(item.legalBasis[0]?.verificationStatus).toBe('원문대조')
  })

  it('별표에 없는 용도는 부적합이다', async () => {
    expect((await review('위락시설')).applicability).toBe('부적합')
  })

  it('조례에 맡긴 용도는 그 조례의 별표를 가리킨다', async () => {
    const item = await review('업무시설')
    expect(['적합', '부적합']).not.toContain(item.applicability)
    expect(JSON.stringify(item)).toContain('김천시 도시계획 조례')
    expect(JSON.stringify(item)).toContain('별표 5')
  })

  it('별표를 한 파일로 묶은 조례면 그 파일을 가리킨다', async () => {
    const annexes = [toProvision({path: '별표 1~26'})]
    const item = await review('업무시설', {annexes})
    expect(JSON.stringify(item)).toContain('별표를 한 파일로 묶은 조례')
  })

  it('초안 규칙이면 알리고 근거에도 표시한다', async () => {
    const item = await review('단독주택', {rules: [toRule({status: '초안'})]})
    expect(item).toMatchObject({applicability: '적합', usesDraftRules: true})
    expect(item.legalBasis[0]?.verificationStatus).toBe('초안')
  })

  it.each([
    ['별표가 바뀌었으면', [toRule({revision: CHANGED})]],
    ['그 용도지역의 규칙이 없으면', []],
  ])('%s 확정하지 않는다', async (_name, rules) => {
    const item = await review('단독주택', {rules})
    expect(item).toMatchObject({applicability: '확인필요', headline: null})
  })
})

describe('isPlanOrdinance', () => {
  it.each([
    ['김천시 도시계획 조례', true],
    ['함안군 계획 조례', true],
    ['창녕군계획 조례', true],
    ['김천시 건축 조례', false],
    ['김천시 경관계획 조례', false],
  ])('%s: %s', (name, expected) => {
    expect(isPlanOrdinance(name)).toBe(expected)
  })
})
