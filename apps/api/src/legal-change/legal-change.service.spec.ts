import type {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import type {ProvisionRevisionService} from '@/legal-provision/provision-revision.service'
import type {Ordinance} from '@/ordinance/entities/ordinance.entity'
import type {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import type {ProvisionRevision} from '@archi/types'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import type {LegalChange} from './entities/legal-change.entity'
import type {LegalSyncRun} from './entities/legal-sync-run.entity'
import {LegalChangeService} from './legal-change.service'

const ARTICLE = '제57조제1항제15호'

const version = (ordinanceSerialNo: string, effectiveDate: string) => ({
  ordinanceId: '2102923',
  ordinanceSerialNo,
  name: '울진군 군계획조례',
  localGovernmentName: '경상북도 울진군',
  effectiveDate,
  revisionType: '일부개정',
})

const change = (paths: string[] = [ARTICLE], overrides: object = {}) => ({
  id: '10',
  lawVersion: null,
  previousOrdinanceVersion: version('1', '2023-05-01'),
  ordinanceVersion: version('2', '2026-12-18'),
  effectiveDate: '2026-12-18',
  detectedAt: new Date('2026-12-23T19:00:00Z'),
  changes: paths.map((path) => ({path, kind: '수정'})),
  ...overrides,
})

const RULE = {
  id: '7',
  authorityLevel: '조례',
  jurisdiction: '경상북도 울진군',
  metric: '건폐율',
  zoningDistrict: '생산녹지지역',
  maxPercent: '20.000',
  sourceArticle: ARTICLE,
  officialId: '1',
  provisionId: '100',
  effectiveFrom: '2023-05-01',
  effectiveTo: null,
}

const CHANGED: ProvisionRevision = {
  result: '변경됨',
  effectiveFrom: '2026-12-18',
  sourceUrl: null,
  changes: [{article: ARTICLE, previousText: '옛 글', currentText: '새 글'}],
}

interface SetupOptions {
  changes?: object[]
  rules?: object[]
  revision?: ProvisionRevision
  runs?: object[]
}

const setup = (options: SetupOptions = {}) => {
  const {
    changes = [change()],
    rules = [RULE],
    revision = CHANGED,
    runs = [],
  } = options
  const getRevisions = vi.fn(
    async (ids: string[]) => new Map(ids.map((id) => [id, revision])),
  )
  const service = new LegalChangeService(
    {getRevisions} as unknown as ProvisionRevisionService,
    {find: async () => changes} as unknown as Repository<LegalChange>,
    {
      find: async () => runs,
      findOne: async () =>
        runs.find((run) => (run as LegalSyncRun).finishedAt) ?? null,
    } as unknown as Repository<LegalSyncRun>,
    {} as unknown as Repository<LegalProvision>,
    {
      findBy: async () => [
        version('1', '2023-05-01'),
        version('2', '2026-12-18'),
      ],
    } as unknown as Repository<Ordinance>,
    {find: async () => rules} as unknown as Repository<RegulationLimitRule>,
  )
  return {service, getRevisions}
}

beforeEach(() => {
  vi.useFakeTimers({
    now: new Date('2026-12-24T12:00:00+09:00'),
    toFake: ['Date'],
  })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('LegalChangeService.getLegalChanges', () => {
  it('근거 조문이 바뀐 규칙을 재확인할 규칙으로 준다. 새 버전의 시행일을 기준으로 본다', async () => {
    const {service, getRevisions} = setup()
    const {changes, reviewRuleCount} = await service.getLegalChanges()
    expect(getRevisions).toHaveBeenCalledWith(['100'], '2026-12-18')
    expect(reviewRuleCount).toBe(1)
    expect(changes[0]).toMatchObject({
      documentName: '울진군 군계획조례',
      isUpcoming: false,
      rules: [{ruleId: '7', maxPercent: '20', changedArticles: [ARTICLE]}],
    })
  })

  it('이 개정이 아니라 앞선 개정에서 바뀐 조문이면 이 개정의 규칙으로 세지 않는다', async () => {
    const {service} = setup({changes: [change(['제7조'])]})
    const {changes, reviewRuleCount} = await service.getLegalChanges()
    expect([changes[0]!.rules, reviewRuleCount]).toEqual([[], 0])
  })

  it('새 버전을 확인한 규칙과 새 버전 시행 전에 끝나는 규칙은 뺀다', async () => {
    const {service} = setup({
      rules: [
        {...RULE, effectiveTo: '2026-12-17'},
        {...RULE, id: '8', officialId: '2', effectiveFrom: '2026-12-18'},
      ],
    })
    expect((await service.getLegalChanges()).reviewRuleCount).toBe(0)
  })

  it('폐지면 조문과 연결되지 않은 규칙까지 모두 재확인할 규칙으로 준다. 폐지 전에 끝나는 규칙은 뺀다', async () => {
    const {service} = setup({
      changes: [
        change([], {
          ordinanceVersion: {
            ...version('2', '2026-12-18'),
            revisionType: '폐지',
          },
        }),
      ],
      rules: [
        RULE,
        {...RULE, id: '8', provisionId: null},
        {...RULE, id: '9', effectiveTo: '2026-12-17'},
      ],
    })
    const {changes, reviewRuleCount} = await service.getLegalChanges()
    expect(reviewRuleCount).toBe(2)
    expect(changes[0]).toMatchObject({
      isAbolished: true,
      unlinkedRuleCount: 0,
      rules: [
        {ruleId: '7', result: '폐지됨', changedArticles: []},
        {ruleId: '8', result: '폐지됨', changedArticles: []},
      ],
    })
  })

  it('조문과 연결되지 않은 규칙은 자동으로 확인하지 못했다고 알린다', async () => {
    const {service} = setup({rules: [{...RULE, provisionId: null}]})
    const {changes} = await service.getLegalChanges()
    expect(changes[0]).toMatchObject({rules: [], unlinkedRuleCount: 1})
  })

  it('두 개정에 걸린 규칙은 한 번만 세고, 재확인할 규칙이 있는 개정을 먼저 준다', async () => {
    const {service} = setup({
      changes: [
        change(['제7조'], {id: '1', effectiveDate: '2027-05-01'}),
        change([ARTICLE], {id: '2'}),
        change([ARTICLE], {id: '3', effectiveDate: '2027-03-01'}),
      ],
    })
    const {changes, reviewRuleCount} = await service.getLegalChanges()
    expect(reviewRuleCount).toBe(1)
    expect(changes.map(({id, isUpcoming}) => [id, isUpcoming])).toEqual([
      ['3', true],
      ['2', false],
      ['1', true],
    ])
  })

  it('확인 중인 실행은 건너뛰고 마지막 결과를 준다', async () => {
    const run = {
      startedAt: new Date('2026-12-23T19:00:00Z'),
      finishedAt: new Date('2026-12-23T19:01:00Z'),
      checkedCount: 162,
      newVersionCount: 0,
      failures: [],
    }
    const running = {...run, finishedAt: null}
    const {service} = setup({runs: [running, run]})
    const {lastCheck, lastFinishedAt} = await service.getLegalChanges()
    expect(lastFinishedAt).toBe('2026-12-23T19:01:00.000Z')
    expect(lastCheck).toMatchObject({finishedAt: lastFinishedAt})
  })
})
