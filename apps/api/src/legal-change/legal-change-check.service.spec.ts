import {LawConnectionError} from '@/common/errors/law.error'
import type {Law} from '@/law/entities/laws.entity'
import type {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import type {LegalProvisionService} from '@/legal-provision/legal-provision.service'
import type {Ordinance} from '@/ordinance/entities/ordinance.entity'
import type {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Logger} from '@nestjs/common'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import type {LegalChange} from './entities/legal-change.entity'
import type {LegalSyncRun} from './entities/legal-sync-run.entity'
import {
  LegalChangeCheckService,
  WHOLE_CHECK,
} from './legal-change-check.service'

const NOW = new Date('2026-12-24T04:00:00+09:00')
const BEFORE = new Date('2026-12-20T00:00:00+09:00')

const version = (
  id: string,
  effectiveDate: string,
  contentFetchedAt: Date | null = BEFORE,
) => ({
  id,
  ordinanceId: '2102923',
  ordinanceSerialNo: id,
  name: '울진군 군계획조례',
  localGovernmentName: '경상북도 울진군',
  effectiveDate,
  promulgationDate: effectiveDate,
  contentFetchedAt,
  createdAt: BEFORE,
  revisionType: contentFetchedAt ? '일부개정' : '폐지',
})

interface SetupOptions {
  versions?: ReturnType<typeof version>[]
  recorded?: Partial<LegalChange>[]
  isFirst?: boolean
  locked?: boolean
}

const setup = (options: SetupOptions = {}) => {
  const {
    versions = [version('1', '2023-05-01'), version('2', '2026-12-18')],
    recorded = [],
    isFirst = false,
    locked = true,
  } = options
  const saveChange = vi.fn(async (change: Partial<LegalChange>) => change)
  const runner = {
    connect: vi.fn(),
    release: vi.fn(),
    query: vi.fn(async () => [{locked}]),
  }
  const provisionService = {
    syncLaw: vi.fn(async (): Promise<null[]> => []),
    syncNewOrdinanceVersions: vi.fn(async (): Promise<null[]> => []),
    syncOrdinance: vi.fn(async (): Promise<null[]> => []),
  }
  const service = new LegalChangeCheckService(
    provisionService as unknown as LegalProvisionService,
    {
      find: async () => recorded,
      save: saveChange,
    } as unknown as Repository<LegalChange>,
    {
      manager: {connection: {createQueryRunner: () => runner}},
      existsBy: async () => !isFirst,
      create: (run: object) => run,
      save: async (run: object) => ({id: '1', ...run}),
    } as unknown as Repository<LegalSyncRun>,
    {
      find: async ({where}: {where: {ordinanceVersionId: string}}) => [
        {
          id: `조문${where.ordinanceVersionId}`,
          path: '제57조제1항제15호',
          contentHash: where.ordinanceVersionId,
          isDeleted: false,
          sortOrder: 0,
        },
      ],
    } as unknown as Repository<LegalProvision>,
    {
      findBy: async () => [],
      countBy: async () => 0,
    } as unknown as Repository<Law>,
    {
      find: async () => versions,
      findBy: async () => versions,
      countBy: async () => 0,
    } as unknown as Repository<Ordinance>,
    {
      find: async () => [
        {officialId: '1', jurisdiction: '경상북도 울진군'},
        {officialId: '9', jurisdiction: '경상북도 김천시'},
      ],
    } as unknown as Repository<RegulationLimitRule>,
  )
  return {service, saveChange, runner, provisionService}
}

beforeEach(() => {
  vi.useFakeTimers({now: NOW, toFake: ['Date']})
  vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('LegalChangeCheckService.check', () => {
  it('시행일이 이웃한 두 버전의 차이를 아직 알리지 않은 것으로 기록한다', async () => {
    const {service, saveChange} = setup()
    await service.check()
    expect(saveChange).toHaveBeenCalledTimes(1)
    const [change] = saveChange.mock.calls[0]!
    expect(change).toMatchObject({
      previousOrdinanceVersionId: '1',
      ordinanceVersionId: '2',
      effectiveDate: '2026-12-18',
      changes: [
        {
          path: '제57조제1항제15호',
          kind: '수정',
          previousProvisionId: '조문1',
          provisionId: '조문2',
        },
      ],
    })
    expect(change.notifiedAt).toBeUndefined()
  })

  it('처음 확인할 때 이미 저장돼 있던 버전은 알린 것으로 적는다. 시행 전이면 시행일에는 다시 알린다', async () => {
    const {service, saveChange} = setup({
      isFirst: true,
      versions: [
        version('1', '2023-05-01'),
        version('2', '2026-12-18'),
        version('3', '2027-02-01'),
      ],
    })
    await service.check()
    const saved = saveChange.mock.calls.map(([change]) => change)
    expect(saved).toMatchObject([
      {notifiedAt: NOW, effectiveNotifiedAt: NOW},
      {notifiedAt: NOW, effectiveNotifiedAt: null},
    ])
  })

  it('처음 확인하면서 새로 받은 버전은 알릴 것으로 남긴다', async () => {
    const {service, saveChange} = setup({
      isFirst: true,
      versions: [version('1', '2023-05-01'), version('2', '2026-12-18', NOW)],
    })
    await service.check()
    expect(saveChange.mock.calls[0]![0].notifiedAt).toBeUndefined()
  })

  it('폐지는 조문 비교 없이 기록하고, 이미 기록한 폐지는 다시 기록하지 않는다', async () => {
    const versions = [
      version('1', '2023-05-01'),
      version('2', '2026-12-17', null),
    ]
    const first = setup({versions})
    const run = await first.service.check()
    expect(run?.failures).toEqual([])
    expect(first.saveChange.mock.calls).toHaveLength(1)
    expect(first.saveChange.mock.calls[0]![0]).toMatchObject({
      previousOrdinanceVersionId: '1',
      ordinanceVersionId: '2',
      effectiveDate: '2026-12-17',
      changes: [],
    })

    const again = setup({
      versions,
      recorded: [
        {
          id: '7',
          previousOrdinanceVersionId: '1',
          ordinanceVersionId: '2',
          notifiedAt: BEFORE,
        },
      ],
    })
    await again.service.check()
    expect(again.saveChange).not.toHaveBeenCalled()
  })

  it('이미 기록한 짝은 다시 기록하지 않고, 사이에 새 버전이 끼면 그다음 버전도 다시 비교한다', async () => {
    const recorded = [
      {
        id: '7',
        previousOrdinanceVersionId: '1',
        ordinanceVersionId: '3',
        notifiedAt: BEFORE,
      },
    ]
    const [first, last] = [
      version('1', '2023-05-01'),
      version('3', '2027-02-01'),
    ]
    const same = setup({recorded, versions: [first, last]})
    await same.service.check()
    expect(same.saveChange).not.toHaveBeenCalled()

    const inserted = setup({
      recorded,
      versions: [first, last, version('2', '2026-12-18')],
    })
    await inserted.service.check()
    const saved = inserted.saveChange.mock.calls.map(([change]) => change)
    expect(saved).toMatchObject([
      {previousOrdinanceVersionId: '1', ordinanceVersionId: '2'},
      {
        id: '7',
        previousOrdinanceVersionId: '2',
        ordinanceVersionId: '3',
        notifiedAt: BEFORE,
      },
    ])
  })

  it('하나가 실패해도 나머지를 확인하고, 실패 목록에 인증키가 든 URL을 남기지 않는다', async () => {
    const {service, provisionService} = setup()
    provisionService.syncNewOrdinanceVersions.mockRejectedValue(
      new LawConnectionError('https://example.test?OC=SECRET', {status: 404}),
    )
    const run = await service.check()
    expect(run).toMatchObject({
      checkedCount: 4,
      finishedAt: NOW,
      failures: [
        {
          target: '울진군 군계획조례(경상북도 울진군)',
          reason: 'LawConnectionError(404)',
        },
      ],
    })
    // 본문을 아직 저장하지 않은 조례도 확인한다
    expect(provisionService.syncOrdinance).toHaveBeenCalledWith('9')
  })

  it('기록하는 중에 멈추면 끝까지 확인하지 못한 것으로 남긴다', async () => {
    const {service, saveChange} = setup()
    saveChange.mockRejectedValue(new Error('SECRET'))
    const run = await service.check()
    expect(run).toMatchObject({
      finishedAt: null,
      failures: [{target: WHOLE_CHECK, reason: 'Error'}],
    })
  })

  it('앞선 실행이 끝나지 않았으면 시작하지 않는다', async () => {
    const {service, runner, provisionService} = setup({locked: false})
    expect(await service.check()).toBeNull()
    expect(provisionService.syncLaw).not.toHaveBeenCalled()
    expect(runner.release).toHaveBeenCalledTimes(1)
  })
})
