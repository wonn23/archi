import type {IncomingMessage} from 'node:http'
import {resolve} from 'node:path'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {LoggerModule} from 'nestjs-pino'
import {JusoModule} from '@/juso/juso.module'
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
        transport:
          process.env.NODE_ENV === 'production'
            ? undefined
            : {target: 'pino-pretty', options: {singleLine: true}},
        customSuccessMessage: (req, res, time) =>
          `${req.method} ${req.url} ${res.statusCode} ${time}ms`,
        autoLogging: {
          ignore: (req: IncomingMessage & {originalUrl?: string}) =>
            (req.originalUrl ?? req.url) === '/',
        },
      },
    }),
    DatabaseModule,
    JusoModule,
    VworldModule,
    DataGoModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
