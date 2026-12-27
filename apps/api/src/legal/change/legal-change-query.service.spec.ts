import type {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import type {ProvisionRevisionService} from '@/legal/document/provision-revision.service'
import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {toRuleDetail} from '@/legal/rules/utils/rule-detail.fixture'
import type {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import type {ProvisionRevision} from '@archi/types'
import type {FindOperator, Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import type {LegalChange} from './entities/legal-change.entity'
import type {LegalSyncRun} from './entities/legal-sync-run.entity'
import {LegalChangeQueryService} from './legal-change-query.service'

const ARTICLE = '제57조제1항제15호'

const version = (serialNo: string, effectiveDate: string) => ({
  kind: '자치법규',
  sourceId: '2102923',
  serialNo,
  name: '울진군 군계획조례',
  localGovernment: '경상북도 울진군',
  effectiveDate,
  revisionType: '일부개정',
})

const change = (paths: string[] = [ARTICLE], overrides: object = {}) => ({
  id: '10',
  previousDocument: version('1', '2023-05-01'),
  document: version('2', '2026-12-18'),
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
  serialNo: '1',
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

interface RunWhere {
  finishedAt?: FindOperator<Date>
  failures?: FindOperator<unknown>
}

// where의 조건을 하나씩 따져, 조건이 빠지거나 바뀌면 테스트가 실패하게 한다
const matchesRun = (run: LegalSyncRun, where: RunWhere): boolean => {
  const {finishedAt, failures} = where
  if (finishedAt) return run.finishedAt !== null
  return (
    failures?.getSql?.('failures') === 'jsonb_array_length(failures) > 0' &&
    run.failures.length > 0
  )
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
  const service = new LegalChangeQueryService(
    {getRevisions} as unknown as ProvisionRevisionService,
    {find: async () => changes} as unknown as Repository<LegalChange>,
    {
      findOne: async ({where}: {where: RunWhere | RunWhere[]}) =>
        runs.find((run) =>
          [where].flat().some((item) => matchesRun(run as LegalSyncRun, item)),
        ) ?? null,
    } as unknown as Repository<LegalSyncRun>,
    {} as unknown as Repository<LegalProvision>,
    {
      findBy: async () => [
        version('1', '2023-05-01'),
        version('2', '2026-12-18'),
      ],
    } as unknown as Repository<LegalDocument>,
    {
      find: async () => rules.map(toRuleDetail),
    } as unknown as Repository<RegulationLimitRule>,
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

describe('LegalChangeQueryService.getLegalChanges', () => {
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
        {...RULE, id: '8', serialNo: '2', effectiveFrom: '2026-12-18'},
      ],
    })
    expect((await service.getLegalChanges()).reviewRuleCount).toBe(0)
  })

  it('폐지면 조문과 연결되지 않은 규칙까지 모두 재확인할 규칙으로 준다. 폐지 전에 끝나는 규칙은 뺀다', async () => {
    const {service} = setup({
      changes: [
        change([], {
          document: {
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
    const {service} = setup({runs: [running, running, run]})
    const {lastCheck, lastFinishedAt} = await service.getLegalChanges()
    expect(lastFinishedAt).toBe('2026-12-23T19:01:00.000Z')
    expect(lastCheck).toMatchObject({finishedAt: lastFinishedAt})
  })

  it('끝까지 확인하지 못했어도 실패가 적힌 실행이면 마지막 결과로 준다', async () => {
    const failed = {
      startedAt: new Date('2026-12-23T19:00:00Z'),
      finishedAt: null,
      checkedCount: 0,
      newVersionCount: 0,
      failures: [{target: '법령 개정 확인 전체', reason: 'Error'}],
    }
    const running = {...failed, failures: []}
    const {service} = setup({runs: [running, failed]})
    const {lastCheck} = await service.getLegalChanges()
    expect(lastCheck).toMatchObject({
      finishedAt: null,
      failures: failed.failures,
    })
  })
})
