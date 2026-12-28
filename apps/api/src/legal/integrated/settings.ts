import type {DataSourceOptions} from 'typeorm'
import {SnakeNamingStrategy} from 'typeorm-naming-strategies'
import {DatabaseConfigError} from '@/common/errors/database.error'

/** 접속과 요청을 이 컴퓨터로 제한하는 개발 서버인지 */
export const localOnly = (env = process.env) => env.NODE_ENV !== 'production'

const connection = (env = process.env) => {
  const {
    DB_HOSTNAME: host,
    DB_PORT,
    DB_DATABASE: database,
    DB_USERNAME: username,
    DB_PASSWORD: password,
  } = env
  DatabaseConfigError.assert(
    host && DB_PORT && database && username && password,
    'DB_HOSTNAME, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD를 확인하세요',
  )
  DatabaseConfigError.assert(
    !localOnly(env) ||
      (host === '127.0.0.1' &&
        DB_PORT === '5433' &&
        database === 'archi' &&
        username === 'root'),
    '개발 서버는 이 컴퓨터의 새 법규 DB(archi)에만 연결합니다',
  )
  return {
    host,
    port: Number(DB_PORT),
    database,
    username,
    password,
    // 운영 DB(Aiven)는 SSL 접속만 받는다. CA 인증서를 두지 않으므로 암호화만 하고 서버 인증서는 검증하지 않는다.
    ssl: localOnly(env) ? undefined : {rejectUnauthorized: false},
  }
}

const entities = [__dirname + '/../../**/*.entity.{js,ts}']

/** 기본 연결. 모든 테이블은 엔티티로 관리하고 public 스키마에 둔다. */
export const apiOptions = (env = process.env) => ({
  ...connection(env),
  entities,
  uuidExtension: 'pgcrypto' as const,
  schema: 'public',
  installExtensions: false,
  migrationsRun: false,
  synchronize: false,
  // 서버와 typeorm 명령이 같은 컬럼 이름(snake_case)을 쓰게 한다
  namingStrategy: new SnakeNamingStrategy(),
})

/**
 * 법규 검색과 검토 기록이 쓰는 연결. 계정은 같고, 오래 걸리는 검색이 다른 조회를 막지 않게 연결 수와 시간을 제한한다.
 * 이 기능의 SQL은 아직 옛 스키마(ledger, stage, search)를 읽는다. 엔티티는 쓰지 않는다.
 */
export const legalOptions = (env = process.env): DataSourceOptions => ({
  type: 'postgres',
  ...connection(env),
  synchronize: false,
  migrationsRun: false,
  installExtensions: false,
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
