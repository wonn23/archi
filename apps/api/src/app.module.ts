import type {IncomingMessage} from 'node:http'
import {resolve} from 'node:path'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {LoggerModule} from 'nestjs-pino'
import {AddressModule} from '@/address/address.module'
import {DataGoModule} from '@/data-go/data-go.module'
import {DatabaseModule} from '@/database/database.module'
import {VworldModule} from '@/vworld/vworld.module'
import {AppController} from './app.controller'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(
        __dirname,
        '..',
        `.env.${process.env.NODE_ENV || 'development'}`,
      ),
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
        // 배포 플랫폼이 몇 초마다 보내는 상태 확인 요청은 정상 응답일 때 남기지 않는다. 실패(5xx)는 예외 필터가 기록한다.
        // 미들웨어 안의 req.url에서는 전역 접두사(/api)가 빠질 수 있어, 원래 주소(originalUrl)로 비교한다.
        autoLogging: {
          ignore: (req: IncomingMessage & {originalUrl?: string}) =>
            (req.originalUrl ?? req.url) === '/api/health',
        },
      },
    }),
    DatabaseModule,
    AddressModule,
    VworldModule,
    DataGoModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
