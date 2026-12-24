import {LawConnectionError} from '@/common/errors/law.error'
import type {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import type {LegalChangeRecordService} from '@/legal/change/legal-change-record.service'
import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Logger} from '@nestjs/common'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {
  LegalChangeCheckService,
  WHOLE_CHECK,
} from './legal-change-check.service'
import type {LegalSyncService} from './legal-sync.service'

const NOW = new Date('2026-12-24T04:00:00+09:00')
const BEFORE = new Date('2026-12-20T00:00:00+09:00')

const version = (
  id: string,
  effectiveDate: string,
  contentFetchedAt: Date | null = BEFORE,
) => ({
  id,
  kind: '자치법규',
  sourceId: '2102923',
  serialNo: id,
  name: '울진군 군계획조례',
  localGovernment: '경상북도 울진군',
  effectiveDate,
  promulgationDate: effectiveDate,
  contentFetchedAt,
  createdAt: BEFORE,
  revisionType: contentFetchedAt ? '일부개정' : '폐지',
})

interface SetupOptions {
  versions?: ReturnType<typeof version>[]
  isFirst?: boolean
  locked?: boolean
}

const setup = (options: SetupOptions = {}) => {
  const {
    versions = [version('1', '2023-05-01'), version('2', '2026-12-18')],
    isFirst = false,
    locked = true,
  } = options
  const record = vi.fn(async (_firstRunStartedAt: Date | null) => 1)
  const runner = {
    connect: vi.fn(),
    release: vi.fn(),
    query: vi.fn(async () => [{locked}]),
  }
  const syncService = {
    syncLaw: vi.fn(async (): Promise<null[]> => []),
    syncNewOrdinanceVersions: vi.fn(async (): Promise<null[]> => []),
    syncOrdinance: vi.fn(async (): Promise<null[]> => []),
  }
  const service = new LegalChangeCheckService(
    syncService as unknown as LegalSyncService,
    {record} as unknown as LegalChangeRecordService,
    {
      manager: {connection: {createQueryRunner: () => runner}},
      existsBy: async () => !isFirst,
      create: (run: object) => run,
      save: async (run: object) => ({id: '1', ...run}),
    } as unknown as Repository<LegalSyncRun>,
    {
      find: async () => versions,
      countBy: async () => 0,
    } as unknown as Repository<LegalDocument>,
    {
      find: async () => [
        {officialId: '1', jurisdiction: '경상북도 울진군'},
        {officialId: '9', jurisdiction: '경상북도 김천시'},
      ],
    } as unknown as Repository<RegulationLimitRule>,
  )
  return {service, record, runner, syncService}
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
  it('처음 확인할 때만 시작 일시를 넘겨, 이미 저장돼 있던 버전을 알린 것으로 적게 한다', async () => {
    const first = setup({isFirst: true})
    await first.service.check()
    expect(first.record).toHaveBeenCalledWith(NOW)
    const next = setup()
    await next.service.check()
    expect(next.record).toHaveBeenCalledWith(null)
  })

  it('하나가 실패해도 나머지를 확인하고, 실패 목록에 인증키가 든 URL을 남기지 않는다', async () => {
    const {service, syncService} = setup()
    syncService.syncNewOrdinanceVersions.mockRejectedValue(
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
    expect(syncService.syncOrdinance).toHaveBeenCalledWith('9')
  })

  it('기록하는 중에 멈추면 끝까지 확인하지 못한 것으로 남긴다', async () => {
    const {service, record} = setup()
    record.mockRejectedValue(new Error('SECRET'))
    const run = await service.check()
    expect(run).toMatchObject({
      finishedAt: null,
      failures: [{target: WHOLE_CHECK, reason: 'Error'}],
    })
  })

  it('앞선 실행이 끝나지 않았으면 시작하지 않는다', async () => {
    const {service, runner, syncService} = setup({locked: false})
    expect(await service.check()).toBeNull()
    expect(syncService.syncLaw).not.toHaveBeenCalled()
    expect(runner.release).toHaveBeenCalledTimes(1)
  })
})
