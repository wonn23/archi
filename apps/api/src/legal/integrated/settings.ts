import type {DataSourceOptions} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

/** 스키마를 나눈 법규 DB를 쓰는지. .env.<NODE_ENV>.legal의 LEGAL_DB=true로 켠다. */
export const integrated = (env = process.env) => env.LEGAL_DB === 'true'

/** 접속과 요청을 이 컴퓨터로 제한하는 개발 서버인지 */
export const localOnly = (env = process.env) =>
  integrated(env) && env.NODE_ENV !== 'production'

/** 개발에서 LEGAL_DB=false로 붙는 전환 전 DB. 복구용 원본이라 읽기만 한다. */
export const recoverySource = (env = process.env) =>
  env.LEGAL_DB === 'false' && env.NODE_ENV !== 'production'

const legalDatabase = (env = process.env) => {
  const {
    DB_HOSTNAME: host,
    DB_PORT,
    DB_DATABASE: database,
    DB_USERNAME,
    DB_SYNC,
    LEGAL_DB_WRITER_PASSWORD,
  } = env
  DatabaseConfigError.assert(
    integrated(env) &&
      host &&
      DB_PORT &&
      database &&
      DB_SYNC === 'false' &&
      LEGAL_DB_WRITER_PASSWORD?.trim(),
    '법규 DB의 접속 정보, DB_SYNC=false, LEGAL_DB_WRITER_PASSWORD를 확인하세요',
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
  ...legalDatabase(env),
  schema: 'api',
  extra: {options: '-c search_path=api'},
  installExtensions: false,
  migrationsRun: false,
  synchronize: false,
})

export const writerOptions = (env = process.env): DataSourceOptions => ({
  type: 'postgres',
  ...legalDatabase(env),
  username: 'cw1_writer',
  password: env.LEGAL_DB_WRITER_PASSWORD,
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
})

export const localOrigin = /^http:\/\/localhost:5173$/
export const localRequest = (headers: {host?: string; origin?: string}) => {
  const {host, origin} = headers
  return (
    !!host &&
    /^(localhost|127\.0\.0\.1)(:8000|:5173)?$/.test(host) &&
    (origin === undefined || localOrigin.test(origin))
  )
}
