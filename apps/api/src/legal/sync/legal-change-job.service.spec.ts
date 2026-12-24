import {LawConnectionError} from '@/common/errors/law.error'
import type {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import type {LegalChangeNotifierService} from '@/legal/change/legal-change-notifier.service'
import type {LegalChangeRecorderService} from '@/legal/change/legal-change-recorder.service'
import type {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {Logger} from '@nestjs/common'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {LegalChangeJobService, WHOLE_CHECK} from './legal-change-job.service'
import type {LegalDocumentCollectorService} from './legal-document-collector.service'
import type {SyncTarget, SyncTargetService} from './sync-target.service'

const NOW = new Date('2026-12-24T04:00:00+09:00')

const TARGETS: SyncTarget[] = [
  {kind: '저장된조례', key: '2102923', label: '울진군 군계획조례'},
  {kind: '새조례', key: '9', label: '경상북도 김천시 조례(일련번호 9)'},
]

const SENT = {slackResult: '전송함', slackError: null}

const setup = ({isFirst = false, locked = true, firstStart = NOW} = {}) => {
  const runner = {
    connect: vi.fn(),
    release: vi.fn(),
    query: vi.fn(async () => [{locked}]),
  }
  const save = vi.fn(async (run: object) => ({id: '1', ...run}))
  const findTargets = vi.fn(async () => TARGETS)
  const collectTarget = vi.fn(
    async (_target: SyncTarget): Promise<null[]> => [],
  )
  const record = vi.fn(async (_firstRunStartedAt: Date | null) => 1)
  const notify = vi.fn(async (_run: object) => SENT)
  const notifyFailure = vi.fn(async () => SENT)
  const service = new LegalChangeJobService(
    {findTargets} as unknown as SyncTargetService,
    {collectTarget} as unknown as LegalDocumentCollectorService,
    {record} as unknown as LegalChangeRecorderService,
    {notify, notifyFailure} as unknown as LegalChangeNotifierService,
    {
      manager: {connection: {createQueryRunner: () => runner}},
      existsBy: async () => !isFirst,
      find: async () => [{startedAt: firstStart}],
      create: (run: object) => run,
      save,
    } as unknown as Repository<LegalSyncRun>,
    {countBy: async () => 3} as unknown as Repository<LegalDocument>,
  )
  return {
    service,
    runner,
    save,
    findTargets,
    collectTarget,
    record,
    notify,
    notifyFailure,
  }
}

beforeEach(() => {
  vi.useFakeTimers({now: NOW, toFake: ['Date']})
  vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
  vi.spyOn(Logger.prototype, 'error').mockReturnValue()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('LegalChangeJobService.run', () => {
  it('대상 조회, 수집, 기록, 알림 순서로 실행하고 전송 결과를 실행 기록에 남긴다', async () => {
    const {service, findTargets, collectTarget, record, notify, save} = setup()
    const run = await service.run()

    const orders = [findTargets, collectTarget, record, notify].map(
      ({mock}) => mock.invocationCallOrder[0]!,
    )
    expect(orders).toEqual([...orders].sort((a, b) => a - b))
    expect(collectTarget.mock.calls).toEqual(TARGETS.map((target) => [target]))
    const checked = {
      finishedAt: NOW,
      checkedCount: 2,
      newVersionCount: 3,
      failures: [],
    }
    // 알리기 전에 확인한 결과를 먼저 저장한다
    expect(save.mock.calls[1]![0]).toMatchObject(checked)
    expect(save.mock.invocationCallOrder[1]).toBeLessThan(orders[3]!)
    expect(notify).toHaveBeenCalledWith(expect.objectContaining(checked))
    expect(run).toMatchObject({...checked, ...SENT})
  })

  it('처음 확인할 때만 시작 일시를 넘겨, 이미 저장돼 있던 버전을 알린 것으로 적게 한다', async () => {
    const first = setup({isFirst: true})
    await first.service.run()
    expect(first.record).toHaveBeenCalledWith(NOW)
    const next = setup()
    await next.service.run()
    expect(next.record).toHaveBeenCalledWith(null)
  })

  it('처음 확인이 멈춰 다시 실행하면 맨 처음 시작한 일시를 넘긴다', async () => {
    const firstStart = new Date('2026-12-23T04:00:00+09:00')
    const {service, record} = setup({isFirst: true, firstStart})
    await service.run()
    expect(record).toHaveBeenCalledWith(firstStart)
  })

  it('하나가 실패해도 나머지를 확인하고, 실패 목록에 인증키가 든 URL을 남기지 않는다', async () => {
    const {service, collectTarget} = setup()
    collectTarget.mockRejectedValueOnce(
      new LawConnectionError('https://example.test?OC=SECRET', {status: 404}),
    )
    expect(await service.run()).toMatchObject({
      checkedCount: 2,
      finishedAt: NOW,
      failures: [
        {target: '울진군 군계획조례', reason: 'LawConnectionError(404)'},
      ],
    })
    expect(collectTarget).toHaveBeenCalledTimes(2)
  })

  it('대상을 찾거나 기록하는 중에 멈추면 끝까지 확인하지 못한 것으로 남기고 알린다', async () => {
    const failed = {
      finishedAt: null,
      failures: [{target: WHOLE_CHECK, reason: 'Error'}],
    }
    const recording = setup()
    recording.record.mockRejectedValue(new Error('SECRET'))
    expect(await recording.service.run()).toMatchObject(failed)
    expect(recording.notify).toHaveBeenCalledTimes(1)

    const finding = setup()
    finding.findTargets.mockRejectedValue(new Error('SECRET'))
    expect(await finding.service.run()).toMatchObject({
      ...failed,
      checkedCount: 0,
    })
    expect(finding.collectTarget).not.toHaveBeenCalled()
  })

  it('앞선 실행이 끝나지 않았으면 시작하지도 알리지도 않는다', async () => {
    const {service, runner, findTargets, notify} = setup({locked: false})
    expect(await service.run()).toBeNull()
    expect(findTargets).not.toHaveBeenCalled()
    expect(notify).not.toHaveBeenCalled()
    expect(runner.release).toHaveBeenCalledTimes(1)
  })

  it('확인 작업 전체가 실패하면 오류 종류를 알리고 오류를 그대로 던진다', async () => {
    const {service, save, notifyFailure} = setup()
    save.mockRejectedValueOnce(new TypeError('비밀이 든 메시지'))
    await expect(service.run()).rejects.toThrow(TypeError)
    expect(notifyFailure).toHaveBeenCalledWith({
      target: WHOLE_CHECK,
      reason: 'TypeError',
    })
  })
})
