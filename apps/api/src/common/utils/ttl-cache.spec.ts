import {describe, expect, it, vi} from 'vitest'
import {createTtlCache} from '@/common/utils/ttl-cache'

describe('createTtlCache', () => {
  it('제한 시간 안에는 같은 키를 다시 조회하지 않는다', async () => {
    let time = 0
    const cached = createTtlCache<string>(1000, () => time)
    const load = vi.fn(async () => '값')
    await cached('a', load)
    time = 999
    await cached('a', load)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('제한 시간이 지나면 다시 조회한다', async () => {
    let time = 0
    const cached = createTtlCache<string>(1000, () => time)
    const load = vi.fn(async () => '값')
    await cached('a', load)
    time = 1000
    await cached('a', load)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('키가 다르면 따로 조회한다', async () => {
    const cached = createTtlCache<string>(1000)
    const load = vi.fn(async () => '값')
    await cached('a', load)
    await cached('b', load)
    expect(load).toHaveBeenCalledTimes(2)
  })

  it('조회가 실패하면 저장하지 않아 다음에 다시 조회한다', async () => {
    const cached = createTtlCache<string>(1000)
    const load = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('실패'))
      .mockResolvedValueOnce('값')
    await expect(cached('a', load)).rejects.toThrow('실패')
    await expect(cached('a', load)).resolves.toBe('값')
  })
})
