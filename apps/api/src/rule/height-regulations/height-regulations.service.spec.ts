import type {LandUsePlan} from '@archi/types'
import {NotFound} from 'fejl'
import {describe, expect, it, vi} from 'vitest'
import {VworldConnectionError} from '@/common/errors/vworld.error'
import type {LawQueryService} from '@/law/law-query.service'
import type {CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import type {VworldService} from '@/vworld/vworld.service'
import {HeightRegulationsService} from './height-regulations.service'

const PNU = '4715010500102980003'
const ADDRESS = {ldCodeNm: '경상북도 김천시 평화동'}

const toLaw = (name: string, regionCode = '', values: object = {}) => ({
  law: {name, regionCode},
  version: {
    id: name,
    name,
    effectiveDate: '2026-01-01',
    promulgationNo: '1673',
    revisionType: '일부개정',
  },
  sourceUrl: '',
  upcoming: [],
  overtaken: null,
  ...values,
})

const LAWS = [toLaw('건축법'), toLaw('건축법 시행령')]
const ORDINANCE = toLaw('김천시 건축 조례', '47150')

const PROVISIONS = [
  {path: '제36조', title: '건축물의 높이 제한', body: '제36조(높이) ① 본문'},
  {path: '제2조', title: '정의', body: '제2조(정의) 용어'},
]

const HEIGHT_RULE = {
  id: '9',
  itemKey: '제3항',
  quote: '자연경관지구 안의 건축물은 3층 이하',
  conditions: {
    all: [{field: '대지구분', op: 'in', value: ['자연경관지구']}],
    otherwise: false,
  },
  result: {
    metric: '최고층수',
    kind: '한도',
    effect: {maxFloors: '3'},
    note: '',
  },
}

const toRule = (values: Partial<CurrentRule> = {}) =>
  toCurrentRule({
    path: '제46조',
    sourceTitle: '김천시 도시계획 조례',
    ...values,
    rule: HEIGHT_RULE,
  })

const setup = (
  options: {
    characteristic?: () => Promise<unknown>
    plans?: () => Promise<Partial<LandUsePlan>[]>
    ordinances?: object[]
    rules?: CurrentRule[]
  } = {},
) => {
  const {characteristic = async () => ADDRESS, plans = async () => []} = options
  const {ordinances = [ORDINANCE], rules = []} = options
  const findCurrentLaws = vi.fn(async ({kind}: {kind: string}) =>
    kind === '법령' ? LAWS : ordinances,
  )
  const findProvisions = async (_id: string, paths?: string[]) =>
    paths
      ? paths.map((path) => ({
          path,
          title: '건축물의 높이 제한',
          body: `${path}(건축물의 높이 제한) ① 본문`,
        }))
      : PROVISIONS
  const service = new HeightRegulationsService(
    {
      getLandCharacteristics: characteristic,
      getLandUsePlans: plans,
    } as unknown as VworldService,
    {findCurrentLaws, findProvisions} as unknown as LawQueryService,
    {findCurrentRules: async () => rules} as unknown as RuleQueryService,
  )
  return {find: () => service.getHeightRegulations({pnu: PNU}), findCurrentLaws}
}

const IN_DISTRICT = async (): Promise<Partial<LandUsePlan>[]> => [
  {
    cnflcAt: '1',
    prposAreaDstrcCodeNm: '자연경관지구',
    prposAreaDstrcCode: 'UQQ',
    ...ADDRESS,
  },
]

describe('HeightRegulationsService', () => {
  it('대지에 걸리는 미결 조문은 수치를 빼고 상태를 알린다', async () => {
    const rules = [toRule({reviewStatus: '수정필요'})]
    const result = await setup({rules, plans: IN_DISTRICT}).find()
    expect(result.collectedClauses).toEqual([])
    expect(result.notes.join()).toContain('수정필요')
    expect((await setup({rules}).find()).notes.join()).not.toContain('수정필요')
  })

  it('관할 건축 조례의 높이 조문과 건축법령 조문을 함께 돌려준다', async () => {
    const result = await setup().find()
    expect(result).toMatchObject({
      address: '경상북도 김천시 평화동',
      jurisdiction: '경상북도 김천시',
      ordinance: {
        title: '김천시 건축 조례',
        effectiveFrom: '2026-01-01',
        promulgationNo: '1673',
      },
      failures: [],
      usesDraftRules: false,
    })
    expect(result.ordinanceArticles.map(({article}) => article)).toEqual([
      '제36조',
    ])
    expect(
      result.laws.map(({title, article}) => `${title} ${article}`),
    ).toEqual([
      '건축법 제60조',
      '건축법 제61조',
      '건축법 시행령 제82조',
      '건축법 시행령 제86조',
    ])
  })

  it('가로구역별 최고높이 숫자는 허가권자에게 확인하라고 알린다', async () => {
    const {notes} = await setup().find()
    expect(notes.join()).toContain('가로구역별 최고높이의 숫자는 허가권자가')
    expect(notes.join()).toContain('빠졌을 수 있습니다')
    expect(notes.join()).toContain('지구단위계획')
  })

  it('시군의 조례가 있으면 시도 조례보다 먼저 쓴다', async () => {
    const province = toLaw('경상북도 건축 조례', '47')
    const {find} = setup({ordinances: [province, ORDINANCE]})
    expect((await find()).ordinance?.title).toBe('김천시 건축 조례')
  })

  it('도에 속한 시군의 조례가 없어 도 조례를 보여 주면 확인하라고 알린다', async () => {
    const province = toLaw('경상북도 건축 조례', '47')
    const {ordinance, notes} = await setup({ordinances: [province]}).find()
    expect(ordinance?.title).toBe('경상북도 건축 조례')
    expect(notes.join()).toContain(
      '경상북도 김천시의 건축 조례가 저장돼 있지 않아',
    )
  })

  it('제주시는 자체 조례가 없으므로 도 조례를 그대로 보여 준다', async () => {
    const {ordinance, notes} = await setup({
      ordinances: [toLaw('제주특별자치도 건축 조례', '50')],
      characteristic: async () => ({
        ldCodeNm: '제주특별자치도 제주시 이도이동',
      }),
    }).find()
    expect(ordinance?.title).toBe('제주특별자치도 건축 조례')
    expect(notes.join()).not.toContain('저장돼 있지 않아')
  })

  it('시행 중인 건축 조례가 저장돼 있지 않으면 직접 확인하라고 알린다', async () => {
    const result = await setup({ordinances: []}).find()
    expect(result.ordinance).toBeNull()
    expect(result.notes.join()).toContain('직접 확인해야 합니다')
  })

  it('시행 예정인 개정본과 폐지를 알린다', async () => {
    const {version} = ORDINANCE
    const upcoming = [
      {...version, effectiveDate: '2027-02-01'},
      {...version, effectiveDate: '2027-03-01', revisionType: '폐지'},
    ]
    const {notes} = await setup({ordinances: [{...ORDINANCE, upcoming}]}).find()
    expect(notes.join()).toContain('2027-02-01 시행 예정인 개정본')
    expect(notes.join()).toContain('2027-03-01에 폐지될 예정')
  })

  it('나중에 공포된 개정본이 먼저 시행됐으면 원문 확인을 안내한다', async () => {
    const overtaken = {promulgationNo: '1692', effectiveDate: '2025-12-26'}
    const ordinances = [{...ORDINANCE, overtaken}]
    const {notes, ordinanceReviewNote} = await setup({ordinances}).find()
    expect(ordinanceReviewNote).toContain('공포 1692, 2025-12-26 시행')
    expect(notes).toContain(ordinanceReviewNote)
  })

  it('대지의 지구에 걸리는 조례 규칙을 근거와 함께 돌려준다', async () => {
    const rules = [toRule({status: '초안'})]
    const result = await setup({rules, plans: IN_DISTRICT}).find()
    expect(result.usesDraftRules).toBe(true)
    expect(result.collectedClauses).toMatchObject([
      {
        id: '9',
        title: '김천시 도시계획 조례',
        article: '제46조제3항',
        maxFloors: '3',
        verificationStatus: '초안',
      },
    ])
    const outside = await setup({rules}).find()
    expect(outside.collectedClauses).toEqual([])
    expect(outside.usesDraftRules).toBe(false)
  })

  it('근거 조문이 바뀐 규칙은 보여 주지 않고 확인하라고 알린다', async () => {
    const rules = [toRule({revision: CHANGED})]
    const result = await setup({rules, plans: IN_DISTRICT}).find()
    expect(result.collectedClauses).toEqual([])
    expect(result.notes.join()).toContain('김천시 도시계획 조례 제46조')
  })

  it('대지 정보가 없으면 건축법령 조문만 돌려주고 사유를 남긴다', async () => {
    const {find, findCurrentLaws} = setup({
      characteristic: async () => {
        throw new NotFound('없음')
      },
    })
    const result = await find()
    expect(result).toMatchObject({address: null, ordinance: null})
    expect(result.laws).toHaveLength(4)
    expect(result.notes.join()).toContain('법정동명을 읽지 못해')
    expect(findCurrentLaws).toHaveBeenCalledTimes(1)
  })

  it('브이월드가 응답하지 않아도 건축법령 조문은 돌려준다', async () => {
    const down = async () => {
      throw new VworldConnectionError()
    }
    const result = await setup({characteristic: down, plans: down}).find()
    expect(result.address).toBeNull()
    expect(result.laws).toHaveLength(4)
    expect(result.failures).toHaveLength(2)
  })

  it('외부 API 오류가 아닌 예외는 숨기지 않는다', async () => {
    const {find} = setup({
      characteristic: async () => {
        throw new TypeError('코드 오류')
      },
    })
    await expect(find()).rejects.toThrow(TypeError)
  })
})
