import type {LegalDocumentService} from '@/legal/document/legal-document.service'
import {Logger} from '@nestjs/common'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {EnforcementStatusScheduler} from './enforcement-status.scheduler'

afterEach(() => {
  vi.restoreAllMocks()
})

const setup = (refreshStatuses: () => Promise<number>) =>
  new EnforcementStatusScheduler({
    refreshStatuses,
  } as unknown as LegalDocumentService)

describe('EnforcementStatusScheduler', () => {
  it('서버가 켜질 때 시행 상태를 다시 계산한다', async () => {
    vi.spyOn(Logger.prototype, 'log').mockReturnValue()
    const refresh = vi.fn(async () => 1)
    await setup(refresh).onApplicationBootstrap()
    expect(refresh).toHaveBeenCalledTimes(1)
  })

  it('실패해도 서버가 켜지고 오류를 기록한다', async () => {
    const error = vi.spyOn(Logger.prototype, 'error').mockReturnValue()
    const scheduler = setup(async () => {
      throw new Error('연결 실패')
    })
    await expect(scheduler.onApplicationBootstrap()).resolves.toBeUndefined()
    expect(error).toHaveBeenCalledTimes(1)
  })
})
