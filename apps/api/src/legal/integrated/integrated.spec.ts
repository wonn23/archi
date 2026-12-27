import 'reflect-metadata'
import {DataSource} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {
  apiOptions,
  integrated,
  localOnly,
  localRequest,
  recoverySource,
  writerOptions,
} from './settings'
import {replay} from './transition.controller'
import {DatabaseConfigError} from '@/common/errors/database.error'
import {verifyApiSchema} from '@/database/verify-api-schema'
import {integratedValidation} from './integrated.module'
import {DirectSearchDto} from '@/legal/search/search.controller'

const env = {
  NODE_ENV: 'development',
  LEGAL_DB: 'true',
  DB_HOSTNAME: '127.0.0.1',
  DB_PORT: '5434',
  DB_DATABASE: 'archi_dev',
  DB_USERNAME: 'archi_dev_app',
  DB_SYNC: 'false',
  LEGAL_DB_WRITER_PASSWORD: '시험',
}
describe('법규 개발 통합', () => {
  it('LEGAL_DB로 켜고 개발 서버에만 로컬 제한을 둔다', () => {
    expect(integrated(env)).toBe(true)
    expect(integrated({...env, LEGAL_DB: undefined})).toBe(false)
    expect(localOnly(env)).toBe(true)
    expect(localOnly({...env, NODE_ENV: 'production'})).toBe(false)
    expect(recoverySource({...env, LEGAL_DB: 'false'})).toBe(true)
    expect(recoverySource({NODE_ENV: 'production', LEGAL_DB: 'false'})).toBe(
      false,
    )
    expect(writerOptions(env)).toMatchObject({
      host: env.DB_HOSTNAME,
      port: 5434,
      database: env.DB_DATABASE,
      username: 'cw1_writer',
      schema: 'ops',
      extra: {options: expect.stringContaining('search_path=ops ')},
      synchronize: false,
      migrationsRun: false,
      installExtensions: false,
    })
  })
  it.each([
    {DB_HOSTNAME: 'example.org'},
    {DB_PORT: '5432'},
    {DB_DATABASE: 'archi'},
    {DB_USERNAME: 'postgres'},
    {DB_SYNC: 'true'},
    {DB_SYNC: undefined},
    {LEGAL_DB_WRITER_PASSWORD: ''},
  ])('잘못된 연결 차단 %o', (override) => {
    expect(() => writerOptions({...env, ...override})).toThrow(
      DatabaseConfigError,
    )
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
      schema: 'api',
    })
    expect(writerOptions(production)).toMatchObject({
      username: 'cw1_writer',
      ssl: {rejectUnauthorized: false},
    })
    expect(() => writerOptions({...production, DB_SYNC: 'true'})).toThrow(
      DatabaseConfigError,
    )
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
  it('검색 요청은 정의되지 않은 필드를 무시하지 않고 거부한다', async () => {
    const pipe = integratedValidation()
    await expect(
      pipe.transform(
        {query: '건폐율', asOf: '2026-12-26', invalid: true},
        {type: 'body', metatype: DirectSearchDto},
      ),
    ).rejects.toMatchObject({
      status: 400,
      response: {error: {code: '입력오류', retryable: false}},
    })
  })
  it('훈련 원본이 다르면 재생하지 않는다', () => {
    expect(() =>
      replay(Buffer.from('[]'), {
        jurisdiction: '5670000',
        topic: '건폐율',
        feature: 'search',
        phase: 'live',
      }),
    ).toThrow('훈련 자료')
  })
})

describe('개발 DB 스키마 전환', () => {
  it('기본 풀의 검색 경로를 api 하나로 제한한다', () => {
    expect(apiOptions(env)).toMatchObject({
      schema: 'api',
      extra: {options: '-c search_path=api'},
      synchronize: false,
      migrationsRun: false,
    })
  })
  it('기본 연결에서 엔티티 조회 권한이 빠지면 기동을 거부한다', async () => {
    const db = new DataSource(writerOptions(env))
    const query = vi.spyOn(db, 'query').mockResolvedValue([{ok: true}])
    await expect(verifyApiSchema(db)).rejects.toThrow('스키마')
    Object.defineProperty(db, 'entityMetadatas', {
      value: [{tableName: 'legal_document'}],
    })
    await verifyApiSchema(db)
    expect(query).toHaveBeenLastCalledWith(
      expect.stringContaining("current_schemas(false)=ARRAY['api']"),
      [['legal_document']],
    )
    query.mockResolvedValue([{ok: false}])
    await expect(verifyApiSchema(db)).rejects.toThrow('스키마')
  })
})
