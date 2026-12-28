import {apiOptions} from '@/legal/integrated/settings'
import {DataSource} from 'typeorm'
import {verifySchema} from './verify-schema'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {SnakeNamingStrategy} from 'typeorm-naming-strategies'

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      // 환경 파일을 읽은 뒤에 접속 정보를 만든다
      useFactory: () => ({
        type: 'postgres',
        migrations: [__dirname + '/migrations/*.{js,ts}'],
        ...apiOptions(),
        retryAttempts: 5,
        retryDelay: 2000,
        namingStrategy: new SnakeNamingStrategy(),
        // logging: true
        // dropSchema: true,
      }),
    }),
  ],
  providers: [
    {
      provide: 'SCHEMA_CHECK',
      inject: [DataSource],
      useFactory: async (db: DataSource) => {
        await verifySchema(db)
        return true
      },
    },
  ],
})
export class DatabaseModule {}
