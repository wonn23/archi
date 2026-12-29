import {DatabaseConfigError} from '@/common/errors/database.error'
import {SnakeNamingStrategy} from 'typeorm-naming-strategies'
import {Module} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {TypeOrmModule} from '@nestjs/typeorm'

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        // 운영 DB(Aiven)는 SSL 접속만 받는다. CA 인증서를 두지 않으므로 암호화만 하고 서버 인증서는 검증하지 않는다.
        const isProduction =
          configService.get<string>('NODE_ENV') === 'production'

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
          isProduction ||
            (host === '127.0.0.1' &&
              port === 5433 &&
              database === 'archi' &&
              username === 'root'),
          '개발 환경에서는 로컬 archi DB에만 연결합니다',
        )

        return {
          type: 'postgres',
          host,
          port,
          username,
          password,
          database,
          schema: 'public',
          namingStrategy: new SnakeNamingStrategy(),
          uuidExtension: 'pgcrypto',
          installExtensions: false,
          migrationsRun: false,
          entities: [__dirname + '/../**/*.entity.{js,ts}'],
          migrations: [__dirname + '/migrations/*.{js,ts}'],
          synchronize:
            !isProduction && configService.get<string>('DB_SYNC') === 'true',
          retryAttempts: 5,
          retryDelay: 2000,
          ssl: isProduction ? {rejectUnauthorized: false} : undefined,
        }
      },
    }),
  ],
})
export class DatabaseModule {}
