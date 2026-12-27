import {apiOptions} from '@/legal/integrated/settings'
import {DataSource} from 'typeorm'
import {verifyApiSchema} from './verify-api-schema'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      // 환경 파일을 읽은 뒤에 접속 정보를 만든다
      useFactory: () => ({
        type: 'postgres',
        entities: [__dirname + '/../**/*.entity.{js,ts}'],
        migrations: [__dirname + '/migrations/*.{js,ts}'],
        ...apiOptions(),
        retryAttempts: 5,
        retryDelay: 2000,
        // logging: true
        // dropSchema: true,
      }),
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
