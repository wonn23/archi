import type {LawApiClient} from '@/law-open-api/law-api.client'
import type {DataSource} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {LawCollectorService} from './law-collector.service'
import type {LawFileStoreService} from './law-file-store.service'
import {LawStoreService} from './law-store.service'

describe('LawCollectorService', () => {
  it('연혁 목록 조회가 실패하면 이미 저장한 법에 이유를 남기고 다시 던진다', async () => {
    const update = vi.fn()
    const searchAll = vi.fn().mockRejectedValue(new Error('연결 실패'))
    const store = new LawStoreService(
      {} as LawFileStoreService,
      {getRepository: () => ({update})} as unknown as DataSource,
    )
    const service = new LawCollectorService(
      {searchAll} as unknown as LawApiClient,
      store,
    )
    await expect(service.collect('건축법')).rejects.toThrow('연결 실패')
    expect(update.mock.calls).toEqual([
      [{kind: '법령', name: '건축법'}, {lastError: '연결 실패'}],
    ])
  })
})
