import 'reflect-metadata'
import {DataSource} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {apiOptions, localOnly, localRequest} from './settings'
import {DatabaseConfigError} from '@/common/errors/database.error'
import {verifySchema} from '@/database/verify-schema'

const env = {
  NODE_ENV: 'development',
  DB_HOSTNAME: '127.0.0.1',
  DB_PORT: '5433',
  DB_DATABASE: 'archi',
  DB_USERNAME: 'root',
  DB_PASSWORD: '시험',
}
describe('DB 접속 설정', () => {
  it('개발 서버에만 로컬 제한을 둔다', () => {
    expect(localOnly(env)).toBe(true)
    expect(localOnly({...env, NODE_ENV: 'production'})).toBe(false)
  })
  it.each([
    {DB_HOSTNAME: 'example.org'},
    {DB_PORT: '5434'},
    {DB_DATABASE: 'archi_dev'},
    {DB_USERNAME: 'postgres'},
    {DB_PASSWORD: ''},
  ])('잘못된 연결 차단 %o', (override) => {
    expect(() => apiOptions({...env, ...override})).toThrow(DatabaseConfigError)
  })
  it('운영은 서버의 접속 정보를 쓰고 SSL로 연결한다', () => {
    const production = {
      ...env,
      NODE_ENV: 'production',
      DB_HOSTNAME: 'db.example.org',
      DB_PORT: '12345',
      DB_DATABASE: 'defaultdb',
      DB_USERNAME: 'admin',
    }
    expect(apiOptions(production)).toMatchObject({
      host: 'db.example.org',
      port: 12345,
      username: 'admin',
      schema: 'public',
      ssl: {rejectUnauthorized: false},
    })
  })
  it('로컬 요청과 지정된 웹 출처만 허용한다', () => {
    const host = 'localhost:5173'
    expect(localRequest({host, origin: 'http://localhost:5173'})).toBe(true)
    expect(localRequest({host: '127.0.0.1:8000'})).toBe(true)
    expect(localRequest({host: 'example.org'})).toBe(false)
    for (const origin of [
      'null',
      'http://localhost:5174',
      'http://localhost:5173.example.org',
      'https://example.org',
    ])
      expect(localRequest({host, origin})).toBe(false)
  })
})

describe('기본 연결의 스키마', () => {
  it('기본 연결은 public 스키마를 쓰고 테이블을 스스로 바꾸지 않는다', () => {
    expect(apiOptions(env)).toMatchObject({
      schema: 'public',
      synchronize: false,
      migrationsRun: false,
    })
  })
  it('기본 연결에서 엔티티 조회 권한이 빠지면 기동을 거부한다', async () => {
    const db = new DataSource({type: 'postgres', ...apiOptions(env)})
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
})
