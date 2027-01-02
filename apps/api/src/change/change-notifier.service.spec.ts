import type {LawVersion} from '@/law/entities/law-version.entity'
import type {LawChunkService} from '@/law/law-chunk.service'
import type {LegalChange} from '@archi/types'
import {Logger} from '@nestjs/common'
import type {ConfigService} from '@nestjs/config'
import type {Repository} from 'typeorm'
import {beforeEach, describe, expect, it, vi} from 'vitest'
import type {ChangeDiffService} from './change-diff.service'
import {ChangeNotifierService} from './change-notifier.service'
import type {ChangeQueryService} from './change-query.service'
import type {ChangeState} from './change-state.service'
import type {SlackService} from './slack.service'

const TODAY = '2027-01-10'

const version = (
  id: string,
  lawId: string,
  effectiveDate: string,
  contentSavedAt: Date | null = new Date(),
) => ({id, lawId, effectiveDate, contentSavedAt}) as unknown as LawVersion

/** 법 1은 처음부터 있던 법, 법 2는 기준(100) 뒤에 처음 수집한 법 */
const VERSIONS = [
  version('10', '1', '2026-01-01'),
  version('11', '1', '2027-01-05'),
  version('101', '1', '2027-06-01'),
  version('201', '2', '2026-01-01'),
  version('202', '2', '2027-09-01'),
]

const STATE: ChangeState = {
  lastCheck: null,
  lastFinishedAt: null,
  slackFailure: null,
  lastVersionId: '100',
  remindedThrough: '2027-01-04',
  waiting: [],
  baselineVersionId: null,
}

const setUp = (
  params: {versions?: LawVersion[]; ruleVersionIds?: string[]} = {},
) => {
  const {versions = VERSIONS, ruleVersionIds = ['11']} = params
  const slack = {isConfigured: vi.fn(() => true), send: vi.fn(async () => {})}
  const pairs = versions.slice(1).flatMap((next, index) => {
    const previous = versions[index]!
    const hasContent = next.contentSavedAt !== null
    return previous.lawId === next.lawId && hasContent ? [{previous, next}] : []
  })
  const toChanges = async (items: typeof pairs) =>
    items.map(({next}): LegalChange => ({
      id: next.id,
      documentName: `법 ${next.id}`,
      previousName: null,
      localGovernmentName: null,
      previousEffectiveFrom: '2026-01-01',
      promulgatedDate: '2026-12-01',
      effectiveFrom: next.effectiveDate,
      isUpcoming: next.effectiveDate > TODAY,
      isAbolished: false,
      handledRules: [],
      sourceUrl: 'https://www.law.go.kr/',
      detectedAt: '2026-12-28T00:00:00.000Z',
      articles: [{article: '제1조', kind: '수정'}],
      rules: ruleVersionIds.includes(next.id)
        ? [
            {
              ruleSetId: '7',
              type: '대지안의공지',
              jurisdiction: '전국',
              ruleCount: 1,
              sourceArticles: [],
              result: '변경됨',
              changedArticles: ['제1조'],
            },
          ]
        : [],
    }))
  const last = [...versions].sort((a, b) => Number(b.id) - Number(a.id))
  const find = async (options?: {take?: number}) =>
    options?.take ? last.slice(0, 1) : versions
  const findUnembeddedLaws = vi.fn(
    async (): Promise<{id: string; name: string}[]> => [],
  )
  const notifier = new ChangeNotifierService(
    {get: () => undefined} as unknown as ConfigService,
    slack as unknown as SlackService,
    {findPairs: async () => pairs} as unknown as ChangeDiffService,
    {toChanges} as unknown as ChangeQueryService,
    {findUnembeddedLaws} as unknown as LawChunkService,
    {find} as unknown as Repository<LawVersion>,
  )
  return {notifier, slack, findUnembeddedLaws}
}

const waitingFor = (versionId: string, isReminder = false): ChangeState => ({
  ...STATE,
  waiting: [{versionId, isReminder}],
})

describe('ChangeNotifierService', () => {
  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined)
  })

  it('알던 법의 새 버전과 그사이 시행된 규칙 관련 개정만 알릴 목록에 더한다', async () => {
    const {notifier} = setUp()
    const state = await notifier.addWaiting(STATE, TODAY)
    expect(state.waiting).toEqual([
      {versionId: '101', isReminder: false},
      {versionId: '11', isReminder: true},
    ])
    expect(state).toMatchObject({lastVersionId: '202', remindedThrough: TODAY})
    const again = await notifier.addWaiting({...state, waiting: []}, TODAY)
    expect(again.waiting).toEqual([])
  })

  it('규칙과 관계없는 개정은 시행일에 다시 알리지 않는다', async () => {
    const {notifier} = setUp({ruleVersionIds: []})
    const {waiting} = await notifier.addWaiting(STATE, TODAY)
    expect(waiting).toEqual([{versionId: '101', isReminder: false}])
  })

  it('전송에 실패하면 목록을 남기고 다음에 다시 보낸 뒤 비운다', async () => {
    const {notifier, slack} = setUp()
    slack.send.mockRejectedValueOnce(new Error('https://비밀 주소'))
    const failed = await notifier.notify(waitingFor('101'), [], TODAY)
    expect(failed.state.waiting).toHaveLength(1)
    expect(failed.state.slackFailure).toBe('Error')
    const sent = await notifier.notify(failed.state, [], TODAY)
    expect(sent.message).toBe(failed.message)
    expect(sent.state).toMatchObject({waiting: [], slackFailure: null})
    await notifier.notify(sent.state, [], TODAY)
    expect(slack.send).toHaveBeenCalledTimes(2)
  })

  it('웹훅 주소가 없거나 글만 볼 때는 보낸 것으로 적지 않는다', async () => {
    const {notifier, slack} = setUp()
    const printed = await notifier.notify(waitingFor('101'), [], TODAY, true)
    expect(printed.message).toContain('법 101')
    expect(printed.state.waiting).toHaveLength(1)
    slack.isConfigured.mockReturnValue(false)
    const {state} = await notifier.notify(waitingFor('101'), [], TODAY)
    expect(state.waiting).toHaveLength(1)
    expect(state.slackFailure).toBe('슬랙 웹훅 주소가 없음')
    expect(slack.send).not.toHaveBeenCalled()
  })

  it('본문을 받지 못한 버전은 보내지 않고 남긴다', async () => {
    const versions = [VERSIONS[0]!, version('101', '1', '2027-06-01', null)]
    const {notifier, slack} = setUp({versions})
    const {message, state} = await notifier.notify(waitingFor('101'), [], TODAY)
    expect(message).toBeNull()
    expect(state.waiting).toEqual([{versionId: '101', isReminder: false}])
    expect(slack.send).not.toHaveBeenCalled()
  })

  it('임베딩을 채운 뒤에도 빠진 법이 있을 때만 알리고, 글만 볼 때는 보내지 않는다', async () => {
    const {notifier, slack, findUnembeddedLaws} = setUp()
    expect(await notifier.notifyUnembedded()).toBeNull()
    expect(slack.send).not.toHaveBeenCalled()
    findUnembeddedLaws.mockResolvedValue([{id: '1', name: '농지법'}])
    expect(await notifier.notifyUnembedded(true)).toContain('농지법')
    expect(slack.send).not.toHaveBeenCalled()
    await notifier.notifyUnembedded()
    expect(slack.send).toHaveBeenCalledExactlyOnceWith(
      expect.stringContaining('농지법'),
    )
  })

  it('처음 확인한 날에는 이미 있던 개정을 건수와 규칙에 걸린 것만 한 번 요약한다', async () => {
    const {notifier, slack} = setUp()
    const first = {...STATE, baselineVersionId: '100'}
    slack.send.mockRejectedValueOnce(new Error('실패'))
    const failed = await notifier.notify(first, [], TODAY)
    expect(failed.message).toContain('이미 저장돼 있던 개정 1건')
    expect(failed.message).toContain('규칙에 걸린 개정 1건')
    expect(failed.message).not.toContain('*법 11*')
    expect(failed.state.baselineVersionId).toBe('100')
    const {state} = await notifier.notify(failed.state, [], TODAY)
    expect(state.baselineVersionId).toBeNull()
    expect((await notifier.notify(state, [], TODAY)).message).toBeNull()
  })
})
