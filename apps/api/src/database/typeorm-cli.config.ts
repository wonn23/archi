import {ConfigService} from '@nestjs/config'
import {config} from 'dotenv'
import {DataSource} from 'typeorm'
import {envFilePaths} from '@/common/env-files'
import {DatabaseConfigError} from '@/common/errors/database.error'
import {apiOptions, integrated} from '@/legal/integrated/settings'

// 앱(app.module)과 같은 규칙으로 NODE_ENV에 맞는 환경 파일(.env.development, .env.production)을 읽는다.
// 운영 DB에 실수로 붙지 않도록 NODE_ENV가 없으면 development로 본다.
const nodeEnv = process.env.NODE_ENV || 'development'
const envPaths = envFilePaths()
const {error} = config({path: envPaths, quiet: true})
DatabaseConfigError.assert(
  !error,
  `환경 파일을 읽지 못했습니다: ${envPaths.join(', ')}`,
)

const configService = new ConfigService()
const host = configService.get<string>('DB_HOSTNAME')
const database = configService.get<string>('DB_DATABASE')

// 어느 환경의 어느 DB에 붙는지 실행 전에 보여 준다. 비밀번호 등 접속 정보는 적지 않는다.
console.log(`[typeorm] NODE_ENV=${nodeEnv} → ${host}/${database}`)

export default new DataSource({
  type: 'postgres',
  host,
  port: Number(configService.get<string>('DB_PORT')),
  username: configService.get<string>('DB_USERNAME'),
  password: configService.get<string>('DB_PASSWORD'),
  database,
  entities: [__dirname + '/../**/*.entity.{js,ts}'],
  migrations: [__dirname + '/migrations/*.{js,ts}'],
  // 법규 DB로 바꾸면 실행 기록도 ops 스키마에 있다. schema를 함께 주면 TypeORM이 api.ops라는 표를 새로 만들므로
  // 비워 두고, 스키마를 적지 않은 SQL은 search_path로 api를 찾게 한다
  ...(integrated()
    ? {
        ...apiOptions(),
        schema: undefined,
        migrationsTableName: 'ops.migrations',
      }
    : {}),
  // database.module과 같다. 운영 DB는 SSL 접속만 받고, 서버 인증서는 검증하지 않는다.
  ssl: nodeEnv === 'production' ? {rejectUnauthorized: false} : undefined,
})
