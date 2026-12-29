import {SnakeNamingStrategy} from 'typeorm-naming-strategies'
import {ConfigService} from '@nestjs/config'
import {config} from 'dotenv'
import {envFilePath} from '@/common/env-files'
import {DataSource} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

// 앱(app.module)과 같은 규칙으로 NODE_ENV에 맞는 환경 파일(.env.development, .env.production)을 읽는다.
// 운영 DB에 실수로 붙지 않도록 NODE_ENV가 없으면 development로 본다.
const nodeEnv = process.env.NODE_ENV || 'development'
const envPath = envFilePath()
const {error} = config({path: envPath, quiet: true})
DatabaseConfigError.assert(!error, `환경 파일을 읽지 못했습니다: ${envPath}`)

const configService = new ConfigService()
const host = configService.get<string>('DB_HOSTNAME')
const port = Number(configService.get<string>('DB_PORT'))
const username = configService.get<string>('DB_USERNAME')
const password = configService.get<string>('DB_PASSWORD')
const database = configService.get<string>('DB_DATABASE')
DatabaseConfigError.assert(
  host && port && username && password && database,
  'DB_HOSTNAME, DB_PORT, DB_DATABASE, DB_USERNAME, DB_PASSWORD를 확인하세요',
)
DatabaseConfigError.assert(
  nodeEnv === 'production' ||
    (host === '127.0.0.1' &&
      port === 5433 &&
      database === 'archi' &&
      username === 'root'),
  '개발 환경에서는 로컬 archi DB에만 연결합니다',
)

// 어느 환경의 어느 DB에 붙는지 실행 전에 보여 준다. 비밀번호 등 접속 정보는 적지 않는다.
console.log(`[typeorm] NODE_ENV=${nodeEnv} → ${host}/${database}`)

export default new DataSource({
  type: 'postgres',
  host,
  port,
  username,
  password,
  database,
  synchronize: false,
  schema: 'public',
  namingStrategy: new SnakeNamingStrategy(),
  uuidExtension: 'pgcrypto',
  installExtensions: false,
  migrationsRun: false,
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  migrations: [__dirname + '/migrations/*.{js,ts}'],
  // database.module과 같다. 운영 DB는 SSL 접속만 받고, 서버 인증서는 검증하지 않는다.
  ssl: nodeEnv === 'production' ? {rejectUnauthorized: false} : undefined,
})
