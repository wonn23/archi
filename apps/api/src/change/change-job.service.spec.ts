import type {AdministrativeRuleCollectorService} from '@/law/administrative-rule-collector.service'
import type {EmbedLawsService} from '@/law/embed-laws.service'
import type {LawCollectorService} from '@/law/law-collector.service'
import type {OrdinanceCollectorService} from '@/law/ordinance-collector.service'
import {Logger} from '@nestjs/common'
import type {DataSource} from 'typeorm'
import {beforeEach, describe, expect, it, vi} from 'vitest'
import {
  ChangeJobService,
  EMBEDDING_STEP,
  WHOLE_CHECK,
} from './change-job.service'
import type {ChangeNotifierService} from './change-notifier.service'
import type {ChangeRecorderService} from './change-recorder.service'
import type {ChangeState, ChangeStateService} from './change-state.service'

vi.mock('@/common/utils/collect-interval', () => ({
  waitCollectInterval: async () => undefined,
}))

const LAWS = [
  {id: '1', kind: '법령', name: '건축법'},
  {id: '2', kind: '자치법규', name: '김천시 건축 조례'},
  {id: '3', kind: '행정규칙', name: '조경기준'},
]

const setUp = (params: {laws?: object[]; isLocked?: boolean} = {}) => {
  const {laws = LAWS, isLocked = false} = params
  const steps: string[] = []
  const states: ChangeState[] = []
  const collect = vi.fn(async (law: {id: string; name: string}) => {
    steps.push(law.name)
    return {lawId: law.id, versionCount: 1, savedDates: ['2027-01-01']}
  })
  const recorder = {
    record: vi.fn(async () => {
      steps.push('기록')
      return 4
    }),
  }
  const embedMissing = vi.fn(async (_names?: readonly string[]) => {
    steps.push('임베딩')
    return {failures: [], isStopped: false}
  })
  const notifier = {
    findLastVersionId: async () => '100',
    addWaiting: vi.fn(async (state: ChangeState) => ({
      ...state,
      waiting: [{versionId: '101', isReminder: false}],
    })),
    notify: vi.fn(async (state: ChangeState) => {
      steps.push('알림')
      return {message: '글', state: {...state, waiting: []}}
    }),
    notifyUnembedded: vi.fn(async (): Promise<string | null> => null),
    notifyFailure: vi.fn(async () => undefined),
  }
  const stateService = {
    read: vi.fn(async () => states.at(-1) ?? null),
    write: vi.fn(async (state: ChangeState) => {
      steps.push('상태')
      states.push(state)
    }),
  }
  const query = vi.fn(async () => [{locked: !isLocked}])
  const release = vi.fn(async () => undefined)
  const find = vi.fn(async () => laws)
  const db = {
    createQueryRunner: () => ({query, release}),
    getRepository: () => ({find}),
  }
  const collector = {update: collect}
  const job = new ChangeJobService(
    collector as unknown as LawCollectorService,
    collector as unknown as OrdinanceCollectorService,
    collector as unknown as AdministrativeRuleCollectorService,
    {embedMissing} as unknown as EmbedLawsService,
    recorder as unknown as ChangeRecorderService,
    notifier as unknown as ChangeNotifierService,
    stateService as unknown as ChangeStateService,
    db as unknown as DataSource,
  )
  return {
    job,
    steps,
    states,
    collect,
    recorder,
    embedMissing,
    notifier,
    query,
    release,
  }
}

describe('ChangeJobService', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined)
  })

  it('모두 저장하고 비교를 기록한 뒤에 알리고, 알린 상태까지 남긴 뒤에 임베딩을 채운다', async () => {
    const {job, steps, states, query, release} = setUp()
    const result = await job.run()
    expect(steps).toEqual([
      '상태',
      '건축법',
      '김천시 건축 조례',
      '조경기준',
      '기록',
      '상태',
      '알림',
      '상태',
      '임베딩',
    ])
    expect(states[1]?.waiting).toHaveLength(1)
    expect(states[2]?.waiting).toEqual([])
    expect(result?.check).toMatchObject({
      checkedCount: 3,
      newVersionCount: 3,
      failures: [],
    })
    expect(states[2]?.lastFinishedAt).toBe(result?.check.finishedAt)
    expect(query).toHaveBeenCalledTimes(2)
    expect(release).toHaveBeenCalledOnce()
  })

  it('처음 확인할 때 이미 있던 버전을 기준으로 남기고 다음 실행에서 바꾸지 않는다', async () => {
    const {job, states} = setUp()
    await job.run()
    expect(states[0]).toMatchObject({
      lastVersionId: '100',
      baselineVersionId: '100',
      waiting: [],
    })
    states.push({...states.at(-1)!, baselineVersionId: null})
    await job.run()
    expect(states.at(-1)?.baselineVersionId).toBeNull()
  })

  it('실패한 법은 나머지를 마친 뒤 한 번 더 확인하고, 이번에 되면 실패로 남기지 않는다', async () => {
    const {job, collect, steps} = setUp()
    collect.mockRejectedValueOnce(new Error('일시 장애'))
    const result = await job.run()
    expect(steps.slice(1, 4)).toEqual([
      '김천시 건축 조례',
      '조경기준',
      '건축법',
    ])
    expect(result?.check).toMatchObject({failures: [], newVersionCount: 3})
  })

  it('한 법이 거듭 실패해도 나머지를 확인하고 이유를 남긴다', async () => {
    const {job, collect, recorder, notifier} = setUp()
    const error = new TypeError('https://비밀 주소')
    collect.mockImplementation(async (law) => {
      if (law.name === '건축법') throw error
      return {lawId: law.id, versionCount: 1, savedDates: []}
    })
    const result = await job.run()
    expect(collect).toHaveBeenCalledTimes(4)
    expect(recorder.record).toHaveBeenCalledOnce()
    const failures = [{target: '건축법', reason: 'TypeError'}]
    expect(result?.check.failures).toEqual(failures)
    expect(result?.check.finishedAt).not.toBeNull()
    expect(notifier.notify.mock.calls[0]).toContainEqual(failures)
  })

  it('잇달아 10개가 실패하면 법제처를 더 부르지 않지만 저장된 것은 비교한다', async () => {
    const laws = Array.from({length: 30}, (_, id) => ({
      id: String(id),
      kind: '법령',
      name: `법 ${id}`,
    }))
    const {job, collect, recorder, states} = setUp({laws})
    collect.mockRejectedValue(new Error('막힘'))
    const result = await job.run()
    expect(collect).toHaveBeenCalledTimes(10)
    expect(recorder.record).toHaveBeenCalledOnce()
    expect(result?.check.finishedAt).toBeNull()
    expect(result?.check.failures[0]?.target).toBe(WHOLE_CHECK)
    expect(states.at(-1)?.lastFinishedAt).toBeNull()
  })

  it('비교 기록이 실패하면 새 버전을 알린 것으로 넘기지 않는다', async () => {
    const {job, recorder, notifier, states} = setUp()
    recorder.record.mockRejectedValueOnce(new Error('DB 오류'))
    const result = await job.run()
    expect(notifier.addWaiting).not.toHaveBeenCalled()
    expect(states.at(-1)?.lastVersionId).toBe('100')
    expect(result?.check.finishedAt).toBeNull()
  })

  it('일부 법만 확인했으면 매일 확인을 마친 것으로 적지 않는다', async () => {
    const {job, states} = setUp()
    await job.run({names: ['건축법']})
    expect(states.at(-1)?.lastCheck).toBeNull()
    expect(states.at(-1)?.lastFinishedAt).toBeNull()
  })

  it('임베딩을 채우지 못해도 확인을 마치고 알린다', async () => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)
    const {job, embedMissing, notifier} = setUp()
    embedMissing.mockRejectedValueOnce(new Error('모델 없음'))
    const result = await job.run()
    expect(notifier.notify).toHaveBeenCalledOnce()
    expect(result?.check).toMatchObject({failures: []})
    expect(result?.check.finishedAt).not.toBeNull()
    expect(result?.message).toBe('글')
    const failure = {target: EMBEDDING_STEP, reason: 'Error'}
    expect(notifier.notifyFailure).toHaveBeenCalledExactlyOnceWith(failure)
    embedMissing.mockRejectedValueOnce(new Error('모델 없음'))
    await job.run({isPrintOnly: true})
    expect(notifier.notifyFailure).toHaveBeenCalledOnce()
  })

  it('매일 확인할 때는 모든 법의 임베딩을 채우고, 채우지 못한 것이 있으면 글에 더한다', async () => {
    const {job, embedMissing, notifier} = setUp()
    notifier.notifyUnembedded.mockResolvedValueOnce('빠진 법')
    const result = await job.run()
    expect(embedMissing).toHaveBeenCalledWith(undefined)
    expect(result?.message).toBe('글\n\n빠진 법')
  })

  it('일부 법만 확인하면 그 법의 임베딩만 채운다', async () => {
    const {job, embedMissing} = setUp()
    await job.run({names: ['건축법']})
    expect(embedMissing).toHaveBeenCalledWith(['건축법'])
  })

  it('다른 곳에서 확인하고 있으면 아무 일도 하지 않는다', async () => {
    const {job, steps, release} = setUp({isLocked: true})
    expect(await job.run()).toBeNull()
    expect(steps).toEqual([])
    expect(release).toHaveBeenCalledOnce()
  })

  it('알리다가 전체가 멈추면 실패를 알리고 잠금을 푼 뒤 다시 던진다', async () => {
    const {job, notifier, query, release} = setUp()
    notifier.notify.mockRejectedValueOnce(new Error('DB 끊김'))
    await expect(job.run()).rejects.toThrow('DB 끊김')
    expect(notifier.notifyFailure).toHaveBeenCalledWith({
      target: WHOLE_CHECK,
      reason: 'Error',
    })
    expect(query).toHaveBeenCalledTimes(2)
    expect(release).toHaveBeenCalledOnce()
  })
})
