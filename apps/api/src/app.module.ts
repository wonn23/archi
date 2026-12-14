import {resolve} from 'node:path'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {LoggerModule} from 'nestjs-pino'
import {AddressModule} from '@/address/address.module'
import {DataGoModule} from '@/data-go/data-go.module'
import {DatabaseModule} from '@/database/database.module'
import {VworldModule} from '@/vworld/vworld.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // turbo·pnpm은 패키지 폴더(apps/api)에서 실행하므로 apps/api/.env.<NODE_ENV>를 읽는다.
      envFilePath: resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`),
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        // pino-pretty는 dev 의존성이므로 운영에서는 JSON 그대로 남긴다.
        transport:
          process.env.NODE_ENV === 'production'
            ? undefined
            : {target: 'pino-pretty', options: {singleLine: true}},
        customSuccessMessage: (req, res, time) =>
          `${req.method} ${req.url} ${res.statusCode} ${time}ms`,
      },
    }),
    DatabaseModule,
    AddressModule,
    VworldModule,
    DataGoModule,
  ],
})
export class AppModule {}
