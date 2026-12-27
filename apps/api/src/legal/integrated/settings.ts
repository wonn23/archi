import type {DataSourceOptions} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

/** 접속과 요청을 이 컴퓨터로 제한하는 개발 서버인지 */
export const localOnly = (env = process.env) => env.NODE_ENV !== 'production'

const connection = (env = process.env) => {
  const {DB_HOSTNAME: host, DB_PORT, DB_DATABASE: database, DB_USERNAME} = env
  DatabaseConfigError.assert(
    host && DB_PORT && database,
    'DB_HOSTNAME, DB_PORT, DB_DATABASE를 확인하세요',
  )
  DatabaseConfigError.assert(
    !localOnly(env) ||
      (host === '127.0.0.1' &&
        DB_PORT === '5434' &&
        database === 'archi_dev' &&
        DB_USERNAME === 'archi_dev_app'),
    '개발 서버는 이 컴퓨터의 통합 개발 DB에만 연결합니다',
  )
  return {host, port: Number(DB_PORT), database}
}

export const apiOptions = (env = process.env) => ({
  ...connection(env),
  schema: 'api',
  extra: {options: '-c search_path=api'},
  installExtensions: false,
  migrationsRun: false,
  synchronize: false,
})

export const writerOptions = (env = process.env): DataSourceOptions => {
  const {LEGAL_DB_WRITER_PASSWORD: password} = env
  DatabaseConfigError.assert(
    password?.trim(),
    'LEGAL_DB_WRITER_PASSWORD를 확인하세요',
  )
  return {
    type: 'postgres',
    ...connection(env),
    username: 'cw1_writer',
    password,
    schema: 'ops',
    synchronize: false,
    migrationsRun: false,
    installExtensions: false,
    // database.module과 같다. 운영 DB는 SSL 접속만 받고, 서버 인증서는 검증하지 않는다.
    ssl: localOnly(env) ? undefined : {rejectUnauthorized: false},
    extra: {
      max: 4,
      options:
        '-c search_path=ops -c timezone=UTC -c lock_timeout=3000 -c statement_timeout=15000 -c max_parallel_workers_per_gather=0 -c work_mem=4MB -c jit=off',
    },
  }
}

export const localOrigin = /^http:\/\/localhost:5173$/
export const localRequest = (headers: {host?: string; origin?: string}) => {
  const {host, origin} = headers
  return (
    !!host &&
    /^(localhost|127\.0\.0\.1)(:8000|:5173)?$/.test(host) &&
    (origin === undefined || localOrigin.test(origin))
  )
}
