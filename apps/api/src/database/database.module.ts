import {apiOptions} from '@/legal/integrated/settings'
import {DataSource} from 'typeorm'
import {verifyApiSchema} from './verify-api-schema'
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

        return {
          type: 'postgres',
          username: configService.get<string>('DB_USERNAME'),
          password: configService.get<string>('DB_PASSWORD'),
          entities: [__dirname + '/../**/*.entity.{js,ts}'],
          migrations: [__dirname + '/migrations/*.{js,ts}'],
          ...apiOptions(),
          retryAttempts: 5,
          retryDelay: 2000,
          ssl: isProduction ? {rejectUnauthorized: false} : undefined,
          // logging: true
          // dropSchema: true,
        }
      },
    }),
  ],
  providers: [
    {
      provide: 'API_SCHEMA_CHECK',
      inject: [DataSource],
      useFactory: async (db: DataSource) => {
        await verifyApiSchema(db)
        return true
      },
    },
  ],
})
export class DatabaseModule {}
