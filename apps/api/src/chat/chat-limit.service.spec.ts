import {
  ChatBusyError,
  ChatDailyLimitError,
  ChatVisitorDailyLimitError,
  ChatVisitorLimitError,
} from '@/common/errors/chat-limit.error'
import type {ConfigService} from '@nestjs/config'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {ChatLimitService} from './chat-limit.service'

const MINUTE_MS = 60_000

const createService = (dailyLimit?: string) =>
  new ChatLimitService({get: () => dailyLimit} as unknown as ConfigService)

const answer = async () => '답변'

describe('ChatLimitService', () => {
  beforeEach(() => {
    vi.useFakeTimers({now: new Date('2026-12-31T01:00:00Z')})
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('한 사람이 1분에 3번까지 묻고, 1분이 지나면 다시 묻는다', async () => {
    const service = createService()
    for (let i = 0; i < 3; i += 1) await service.run('가', answer)
    await expect(service.run('가', answer)).rejects.toThrow(
      ChatVisitorLimitError,
    )
    expect(await service.run('나', answer)).toBe('답변')
    vi.advanceTimersByTime(MINUTE_MS)
    expect(await service.run('가', answer)).toBe('답변')
  })

  it('한 사람이 하루에 20번까지 묻고, 한국 오전 9시가 지나면 다시 묻는다', async () => {
    const service = createService()
    for (let i = 0; i < 20; i += 1) {
      await service.run('가', answer)
      vi.advanceTimersByTime(MINUTE_MS)
    }
    await expect(service.run('가', answer)).rejects.toThrow(
      ChatVisitorDailyLimitError,
    )
    vi.setSystemTime(new Date('2027-01-01T00:00:00Z'))
    expect(await service.run('가', answer)).toBe('답변')
  })

  it.each([
    ['정한 수', '2', 2],
    ['0이면 바로', '0', 0],
    ['잘못 적으면 기본값', '많이', 45],
  ])(
    '모두 합쳐 하루 한도를 넘으면 받지 않는다(%s)',
    async (_, value, count) => {
      const service = createService(value)
      for (let i = 0; i < count; i += 1) await service.run(`${i}`, answer)
      const task = vi.fn(answer)
      await expect(service.run('끝', task)).rejects.toThrow(ChatDailyLimitError)
      expect(task).not.toHaveBeenCalled()
    },
  )

  it('한꺼번에 3개까지 답하고, 실패해도 자리를 비운다', async () => {
    const service = createService()
    const failures: (() => void)[] = []
    const wait = () =>
      new Promise<string>((_, reject) => {
        failures.push(() => reject(new Error('실패')))
      })
    const running = ['가', '나', '다'].map((visitor) =>
      service.run(visitor, wait),
    )
    await expect(service.run('라', answer)).rejects.toThrow(ChatBusyError)
    failures.forEach((fail) => fail())
    await Promise.allSettled(running)
    expect(await service.run('라', answer)).toBe('답변')
  })
})
