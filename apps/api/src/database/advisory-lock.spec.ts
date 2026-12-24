import {Logger} from '@nestjs/common'
import type {DataSource} from 'typeorm'
import {afterEach, beforeEach, expect, it, vi} from 'vitest'
import {withAdvisoryLock} from './advisory-lock'

const setup = (query: (sql: string) => Promise<unknown>) => {
  const runner = {
    connect: vi.fn(async () => {}),
    query: vi.fn(query),
    release: vi.fn(async () => {}),
  }
  const dataSource = {createQueryRunner: () => runner}
  return {runner, dataSource: dataSource as unknown as DataSource}
}

beforeEach(() => {
  vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
})
afterEach(() => vi.restoreAllMocks())

it('잠금을 잡고 실행한 뒤 풀고 연결을 돌려준다', async () => {
  const {runner, dataSource} = setup(async () => [{locked: true}])
  expect(await withAdvisoryLock(dataSource, 7, async () => '결과')).toBe('결과')
  expect(runner.query.mock.calls.map(([sql]) => sql)).toEqual([
    'SELECT pg_try_advisory_lock($1) AS locked',
    'SELECT pg_advisory_unlock($1)',
  ])
  expect(runner.release).toHaveBeenCalledTimes(1)
})

it('다른 프로세스가 잡고 있으면 실행하지 않고 null을 준다', async () => {
  const {runner, dataSource} = setup(async () => [{locked: false}])
  const run = vi.fn(async () => '결과')
  expect(await withAdvisoryLock(dataSource, 7, run)).toBeNull()
  expect(run).not.toHaveBeenCalled()
  expect(runner.release).toHaveBeenCalledTimes(1)
})

it('잠금을 풀지 못해도 결과를 주고 연결을 돌려준다', async () => {
  const {runner, dataSource} = setup(async (sql) => {
    if (sql.includes('unlock')) throw new Error('연결 끊김')
    return [{locked: true}]
  })
  expect(await withAdvisoryLock(dataSource, 7, async () => '결과')).toBe('결과')
  expect(runner.release).toHaveBeenCalledTimes(1)
})

it('잠금 조회나 실행이 실패하면 오류를 그대로 던지고 연결을 돌려준다', async () => {
  const failed = setup(async () => {
    throw new TypeError('조회 실패')
  })
  await expect(
    withAdvisoryLock(failed.dataSource, 7, async () => '결과'),
  ).rejects.toThrow(TypeError)
  expect(failed.runner.release).toHaveBeenCalledTimes(1)

  const {runner, dataSource} = setup(async () => [{locked: true}])
  await expect(
    withAdvisoryLock(dataSource, 7, async () => {
      throw new RangeError('실행 실패')
    }),
  ).rejects.toThrow(RangeError)
  expect(runner.query).toHaveBeenCalledTimes(2)
  expect(runner.release).toHaveBeenCalledTimes(1)
})
