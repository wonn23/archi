import type {DataSource} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {RuleRevisionService} from './rule-revision.service'

const fixture = () => {
  const query = vi.fn()
  const transaction = vi.fn(
    (
      _isolation: string,
      execute: (tx: {query: typeof query}) => Promise<string>,
    ) => execute({query}),
  )
  const service = new RuleRevisionService({
    transaction,
  } as unknown as DataSource)
  return {query, transaction, service}
}

describe('개정 관리 작업', () => {
  it.each([
    ['0', '개정'],
    ['1.1', '개정'],
    ['1', '  \t '],
  ])(
    '잘못된 직전 키 또는 사유는 시작 전에 거부한다 %s',
    async (prior, reason) => {
      const {service, transaction} = fixture()
      await expect(service.revise(prior, reason)).rejects.toThrow()
      expect(transaction).not.toHaveBeenCalled()
    },
  )
  it('원문 기관 코드와 항목으로 잠근 후 현행 원행이 바뀌면 중단한다', async () => {
    const {query, service} = fixture()
    query
      .mockResolvedValueOnce([{area: '5250000', topic: '19', sourceId: '4'}])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
    await expect(service.revise('7', '원행 확인')).rejects.toThrow()
    expect(query).toHaveBeenNthCalledWith(
      2,
      'SELECT stage.lock_review($1,$2)',
      ['5250000', '19'],
    )
    expect(query).toHaveBeenNthCalledWith(
      3,
      expect.stringContaining('FOR UPDATE OF t'),
      ['7', '5250000', '19', '4'],
    )
    expect(query).toHaveBeenCalledTimes(3)
  })
  it('검증이 끝나기 전에는 동결과 포인터 전환을 하지 않는다', async () => {
    const {query, service, transaction} = fixture()
    query
      .mockResolvedValueOnce([{area: '5670000', topic: '3', sourceId: '2451'}])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([
        {
          data: {
            metric: '건폐율',
            maxPercent: 60,
            conditionFlag: null,
            conditionNote: null,
          },
        },
      ])
      .mockResolvedValueOnce([{id: '8'}])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([])
    await expect(service.revise('7', '근거 대조')).rejects.toThrow()
    expect(transaction).toHaveBeenCalledTimes(1)
    expect(query).toHaveBeenLastCalledWith(
      expect.stringContaining('stage.valid_payload'),
      ['8'],
    )
    expect(query).toHaveBeenCalledTimes(6)
  })
})
