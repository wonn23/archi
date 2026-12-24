import {Logger} from '@nestjs/common'
import type {Repository} from 'typeorm'
import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import type {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {
  type LegalChangeCheckService,
  WHOLE_CHECK,
} from './legal-change-check.service'
import {LegalChangeJobService} from './legal-change-job.service'
import type {LegalChangeNotifierService} from '@/legal/change/legal-change-notifier.service'

const setup = (check: () => Promise<object | null>) => {
  const notify = vi.fn(async () => ({slackResult: '전송함', slackError: null}))
  const notifyFailure = vi.fn(async () => ({}))
  const save = vi.fn(async (run: object) => run)
  const service = new LegalChangeJobService(
    {check} as unknown as LegalChangeCheckService,
    {notify, notifyFailure} as unknown as LegalChangeNotifierService,
    {save} as unknown as Repository<LegalSyncRun>,
  )
  return {service, notify, notifyFailure, save}
}

beforeEach(() => {
  vi.spyOn(Logger.prototype, 'error').mockReturnValue()
})
afterEach(() => vi.restoreAllMocks())

it('확인한 결과를 넘겨 알리고 전송 결과를 실행 기록에 남긴다', async () => {
  const failures = [{target: '조례', reason: 'LawConnectionError'}]
  const {service, notify, save} = setup(async () => ({
    id: '1',
    checkedCount: 2,
    failures,
  }))
  await service.run()
  expect(notify).toHaveBeenCalledWith({id: '1', checkedCount: 2, failures})
  expect(save).toHaveBeenCalledWith({
    id: '1',
    checkedCount: 2,
    failures,
    slackResult: '전송함',
    slackError: null,
  })
})

it('앞선 실행이 끝나지 않았으면 알리지 않는다', async () => {
  const {service, notify} = setup(async () => null)
  expect(await service.run()).toBeNull()
  expect(notify).not.toHaveBeenCalled()
})

it('확인 작업 전체가 실패해도 오류 종류를 알린다', async () => {
  const {service, notifyFailure} = setup(async () => {
    throw new TypeError('비밀이 든 메시지')
  })
  await expect(service.run()).rejects.toThrow(TypeError)
  expect(notifyFailure).toHaveBeenCalledWith({
    target: WHOLE_CHECK,
    reason: 'TypeError',
  })
})
