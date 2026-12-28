import 'reflect-metadata'
import {DataSource} from 'typeorm'
import {expect, it, vi} from 'vitest'
import {verifySchema} from './verify-schema'

it('기본 연결에서 엔티티 조회 권한이 빠지면 배포 전 검사에 실패한다', async () => {
  const db = new DataSource({type: 'postgres'})
  const query = vi.spyOn(db, 'query').mockResolvedValue([{ok: true}])
  await expect(verifySchema(db)).rejects.toThrow('스키마')
  Object.defineProperty(db, 'entityMetadatas', {
    value: [{tableName: 'law'}],
  })
  await verifySchema(db)
  expect(query).toHaveBeenLastCalledWith(
    expect.stringContaining("current_schema()='public'"),
    [['public.law']],
  )
  query.mockResolvedValue([{ok: false}])
  await expect(verifySchema(db)).rejects.toThrow('스키마')
})
