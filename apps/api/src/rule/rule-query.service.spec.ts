import {ChangeCheck} from '@/change/entities/change-check.entity'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import type {Repository} from 'typeorm'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {reviewState} from '@/rule/review/review-state'
import type {ProvisionText} from '@/law/entities/provision-text.entity'
import {RuleSetBasis} from './entities/rule-set-basis.entity'
import {Rule} from './entities/rule.entity'
import {RuleQueryService} from './rule-query.service'

const RULE = {
  id: '1',
  ruleSetId: '10',
  ruleSet: {regionCode: '47150', status: '초안'},
  provisionId: '100',
  provision: {
    id: '100',
    path: '제59조',
    lawId: '7',
    law: {id: '7', kind: '자치법규'},
  },
  itemKey: '건폐율 제4호',
  quote: '옛 글',
  conditions: {all: [], otherwise: false},
  result: {metric: '건폐율'},
}

const VERSION = {
  id: '70',
  lawId: '7',
  law: {kind: '자치법규', officialId: '1'},
  name: '김천시 도시계획 조례',
  serialNo: '2112719',
  effectiveDate: '2026-02-26',
  promulgatedDate: '2026-02-26',
  revisionType: '일부개정',
  contentSavedAt: new Date(),
}

const CHECKED = {
  id: '500',
  provisionId: '100',
  body: Array.from(
    {length: 42},
    (_, index) => `${index + 1}. 지역 ${index + 1} 옛 글`,
  ).join('\n'),
  provision: RULE.provision,
}

const createService = (repositories: Map<unknown, object>) =>
  new RuleQueryService(
    repositories.get(Rule) as Repository<Rule>,
    repositories.get(LawVersion) as Repository<LawVersion>,
    repositories.get(LawVersionProvision) as Repository<LawVersionProvision>,
    repositories.get(RuleSetBasis) as Repository<RuleSetBasis>,
    (repositories.get(ChangeCheck) ?? {
      find: async () => [],
    }) as Repository<ChangeCheck>,
  )

const setup = (
  options: {
    current?: object
    version?: object
    others?: object[]
    replaced?: object[]
  } = {},
) => {
  const {current, version, others = [], replaced = []} = options
  const text = {id: '500', body: '옛 글', contentHash: 'a', ...current}
  const find = vi.fn(async () => [RULE])
  const findBy = vi.fn(async (): Promise<object[]> => [])
  const repositories = new Map<unknown, object>([
    [
      Rule,
      {
        find,
        manager: {findBy, query: async () => [], find: async () => [CHECKED]},
      },
    ],
    [LawVersion, {find: async () => [{...VERSION, ...version}, ...others]}],
    [
      LawVersionProvision,
      {
        find: async ({select}: {select?: unknown}) =>
          select
            ? [{provisionId: '100', textId: '501'}]
            : [{provisionId: '100', text}],
        findBy: async () => [{textId: '500', lawVersionId: '71'}],
      },
    ],
    [RuleSetBasis, {find: async () => [{ruleSetId: '10', text: CHECKED}]}],
    [ChangeCheck, {find: async () => replaced}],
  ])
  const service = createService(repositories)
  const query = (params: object = {}) =>
    service.findCurrentRules({
      type: '건폐율용적률',
      pnu: '4715010500102980003',
      referenceDate: '2026-12-28',
      ...params,
    })
  return {query, find, findBy}
}

describe('RuleQueryService', () => {
  afterEach(() => vi.unstubAllEnvs())
  it('개별 검수에서는 초안 미리보기가 꺼져도 미결 예외와 판본을 넘긴다', async () => {
    vi.stubEnv('RULE_REVIEW_ENABLED', 'true')
    vi.stubEnv('RULE_REVIEW_KEY', 'k'.repeat(32))
    vi.stubEnv('RULE_DRAFTS_ENABLED', 'false')
    const {query, find} = setup()
    expect(await query()).toMatchObject([
      {reviewStatus: '초안', preview: false, currentBasisIds: ['500']},
    ])
    const [options] = find.mock.calls[0] as unknown as [
      {where: {ruleSet: {status: {value: string[]}}}},
    ]
    expect(options.where.ruleSet.status.value).toEqual(['확인', '초안'])
    vi.stubEnv('RULE_DRAFTS_ENABLED', 'true')
    expect(await query()).toMatchObject([{reviewStatus: '초안', preview: true}])
  })

  it('초안 묶음의 42건 중 41건만 확인하고 미래 판본은 현행 검수와 분리한다', async () => {
    vi.stubEnv('RULE_REVIEW_ENABLED', 'true')
    vi.stubEnv('RULE_REVIEW_KEY', 'k'.repeat(32))
    vi.stubEnv('RULE_DRAFTS_ENABLED', 'false')
    const {query, find, findBy} = setup({
      others: [{...VERSION, id: '71', effectiveDate: '2027-01-01'}],
    })
    find.mockResolvedValue(
      Array.from({length: 42}, (_, index) => ({
        ...RULE,
        id: String(index + 1),
        itemKey: `건폐율 제${index + 1}호`,
        quote: `${index + 1}. 지역 ${index + 1} 옛 글`,
      })),
    )
    const rows = await query({includesDrafts: true})
    expect(rows).toHaveLength(42)
    expect(rows[0]).toMatchObject({
      currentBasisIds: ['500'],
      pendingBasisIds: ['501'],
    })
    const texts = new Map([['500', CHECKED as unknown as ProvisionText]])
    const reviews = rows.map((row, index) => ({
      ruleId: row.rule.id,
      token: reviewState(row, undefined, texts).token,
      status: index === 41 ? '수정필요' : '확인',
    }))
    findBy.mockResolvedValue(reviews)
    const current = await query()
    expect(current.filter(({status}) => status === '확인')).toHaveLength(41)
    expect(current.at(-1)).toMatchObject({
      reviewStatus: '수정필요',
      status: '초안',
      preview: false,
    })
    findBy.mockResolvedValue([
      {...reviews[0], status: '폐기'},
      ...reviews.slice(1),
    ])
    expect(await query()).toHaveLength(41)
  })

  it('필지의 시도·시·시군구 코드와 전국 규칙을 찾고 원문 주소를 붙인다', async () => {
    const {query, find} = setup()
    const [found] = await query()
    const [options] = find.mock.calls[0] as unknown as [
      {where: {ruleSet: {regionCode: {value: string[]}}}},
    ]
    expect(options.where.ruleSet.regionCode.value).toEqual([
      '',
      '47',
      '4715',
      '47150',
    ])
    expect(found).toMatchObject({
      path: '제59조',
      sourceTitle: '김천시 도시계획 조례',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112719',
      revision: {result: '변경없음'},
    })
  })

  it.each([
    ['변경됨', {current: {id: '501', body: '새 글'}}],
    ['삭제됨', {current: {id: '502', contentHash: DELETED_HASH}}],
    ['폐지됨', {version: {revisionType: '폐지'}}],
    ['연결안됨', {version: {contentSavedAt: null}}],
  ])('근거 조문이 %s이면 그 결과를 알린다', async (result, options) => {
    const [found] = await setup(options).query()
    expect(found?.revision.result).toBe(result)
  })

  it('대조한 글이 나중에 공포되고 먼저 시행된 버전의 것이면 그 버전을 알린다', async () => {
    const others = [
      {
        ...VERSION,
        id: '71',
        promulgationNo: '1692',
        effectiveDate: '2025-12-26',
        promulgatedDate: '2026-03-01',
      },
    ]
    const current = {id: '501', body: '새 글'}
    const [found] = await setup({others, current}).query()
    expect(found?.overtakenBasis).toEqual({
      promulgationNo: '1692',
      effectiveFrom: '2025-12-26',
    })
    // 시행 중인 글도 대조한 글과 같으면 알릴 것이 없다
    const [same] = await setup({others}).query()
    expect(same?.overtakenBasis).toBeNull()
  })

  it('기준일까지 시행된 버전이 없으면 규칙을 쓰지 않는다', async () => {
    const {query} = setup({version: {effectiveDate: '2027-01-01'}})
    expect(await query()).toEqual([])
  })

  it('교체한 묶음은 쓰지 않고, 그 묶음을 지정해 볼 때만 돌려준다', async () => {
    const {query} = setup({replaced: [{targetRuleSetId: '10'}]})
    expect(await query()).toEqual([])
    expect(await query({ruleSetId: '10'})).toHaveLength(1)
  })

  describe('조례가 시행령의 별표를 따르게 한 규칙', () => {
    const DECREE_LAW = {id: '8', kind: '법령'}
    const ANNEX = {id: '200', path: '별표 1', lawId: '8', law: DECREE_LAW}
    const {provision: article} = RULE
    const query = (articleText: string) => {
      const toText = (id: string, provision: object) => ({
        id,
        body: id,
        contentHash: id,
        provisionId: (provision as {id: string}).id,
        provision,
      })
      const texts = [toText('900', ANNEX), toText('500', article)]
      const repositories = new Map<unknown, object>([
        [
          Rule,
          {find: async () => [{...RULE, provisionId: '200', provision: ANNEX}]},
        ],
        [
          LawVersion,
          {
            find: async () => [
              VERSION,
              {...VERSION, id: '80', lawId: '8', name: '주차장법 시행령'},
            ],
          },
        ],
        [
          LawVersionProvision,
          {
            find: async () => [
              {provisionId: '200', text: texts[0]},
              {provisionId: '100', text: toText(articleText, article)},
            ],
          },
        ],
        [
          RuleSetBasis,
          {find: async () => texts.map((text) => ({ruleSetId: '10', text}))},
        ],
      ])
      return createService(repositories).findCurrentRules({
        type: '부설주차장',
        referenceDate: '2026-12-28',
      })
    }

    it('근거로 조례의 조를 돌려준다', async () => {
      const [found] = await query('500')
      expect(found).toMatchObject({
        path: '제59조',
        sourceTitle: '김천시 도시계획 조례',
        revision: {result: '변경없음'},
      })
    })

    it('시행령은 그대로여도 조례의 조가 바뀌었으면 알린다', async () => {
      const [found] = await query('501')
      expect(found).toMatchObject({
        revision: {result: '변경됨'},
        revisionPlace: '김천시 도시계획 조례 제59조',
      })
    })
  })
})
