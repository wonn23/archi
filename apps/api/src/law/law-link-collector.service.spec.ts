import type {LawApiClient} from '@/law-open-api/law-api.client'
import type {DataSource} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {LawLinkCollectorService} from './law-link-collector.service'

const setup = (law: object | null) => {
  const transaction = vi.fn()
  const getOrdinanceLinks = vi.fn().mockRejectedValue(new Error('연결 실패'))
  const service = new LawLinkCollectorService(
    {
      getDelegatingArticles: vi.fn().mockResolvedValue([]),
      getOrdinanceLinks,
    } as unknown as LawApiClient,
    {
      getRepository: () => ({findOneBy: vi.fn().mockResolvedValue(law)}),
      transaction,
    } as unknown as DataSource,
  )
  return {service, transaction}
}

describe('LawLinkCollectorService', () => {
  it('연계 조회가 실패하면 저장한 연결을 건드리지 않고 던진다', async () => {
    const {service, transaction} = setup({id: '1', officialId: '001823'})
    await expect(service.collect('건축법')).rejects.toThrow('연결 실패')
    expect(transaction).not.toHaveBeenCalled()
  })

  it('본문을 저장하지 않은 법령이면 실패시킨다', async () => {
    const {service} = setup(null)
    await expect(service.collect('건축법')).rejects.toThrow('먼저 본문을')
  })
})
