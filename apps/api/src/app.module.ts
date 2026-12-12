import {resolve} from 'node:path'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {LoggerModule} from 'nestjs-pino'
import {AddressModule} from '@/address/address.module'

@Module({
  imports: [
    // turbo·pnpm은 패키지 폴더(apps/api)에서 실행하므로 저장소 루트의 .env를 읽는다.
    ConfigModule.forRoot({isGlobal: true, envFilePath: resolve(process.cwd(), '../../.env')}),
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
    AddressModule,
  ],
})
export class AppModule {}
