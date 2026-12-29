import {Logger} from '@nestjs/common'
import type {ConfigService} from '@nestjs/config'
import {describe, expect, it, vi} from 'vitest'
import type {ChangeJobService} from './change-job.service'
import {ChangeScheduler} from './change.scheduler'

const setUp = (enabled: string | undefined) => {
  const run = vi.fn(async () => null)
  const scheduler = new ChangeScheduler(
    {get: () => enabled} as unknown as ConfigService,
    {run} as unknown as ChangeJobService,
  )
  return {scheduler, run}
}

describe('ChangeScheduler', () => {
  it.each([undefined, '', 'false', '1'])(
    'LAW_CHECK_ENABLED가 true가 아니면(%s) 확인하지 않는다',
    async (enabled) => {
      const {scheduler, run} = setUp(enabled)
      await scheduler.run()
      expect(run).not.toHaveBeenCalled()
    },
  )

  it('켜져 있으면 확인하고, 실패해도 서버로 오류를 던지지 않는다', async () => {
    const log = vi
      .spyOn(Logger.prototype, 'error')
      .mockImplementation(() => undefined)
    const {scheduler, run} = setUp('true')
    run.mockRejectedValueOnce(new Error('실패'))
    await expect(scheduler.run()).resolves.toBeUndefined()
    expect(run).toHaveBeenCalledOnce()
    expect(log).toHaveBeenCalledWith('법령 개정 확인 실패: Error')
  })
})
