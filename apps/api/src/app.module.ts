import type {IncomingMessage} from 'node:http'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {APP_FILTER} from '@nestjs/core'
import {envFilePath} from '@/common/env-files'
import {LoggerModule} from 'nestjs-pino'
import {JusoModule} from '@/juso/juso.module'
import {DataGoModule} from '@/data-go/data-go.module'
import {DatabaseModule} from '@/database/database.module'
import {GlobalExceptionFilter} from '@/common/errors/global-exception.filter'
import {VworldModule} from '@/vworld/vworld.module'
import {AppController} from './app.controller'
import {LawOpenApiModule} from '@/law-open-api/law-open-api.module'
import {RegulationLimitsModule} from '@/rule/regulation-limits/regulation-limits.module'
import {HeightRegulationsModule} from '@/rule/height-regulations/height-regulations.module'
import {SetbackModule} from '@/setback/setback.module'
import {ParkingRequirementsModule} from '@/rule/parking-requirements/parking-requirements.module'
import {OpenSpaceModule} from '@/open-space/open-space.module'
import {BuildingUseModule} from '@/rule/building-use/building-use.module'
import {RuleSetsModule} from '@/rule/rule-sets/rule-sets.module'
import {EumModule} from '@/eum/eum.module'
import {ChangeServerModule} from '@/change/change.module'
import {LandUseLawsModule} from '@/land-use-laws/land-use-laws.module'
import {ChatModule} from '@/chat/chat.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFilePath(),
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        redact: ['req.headers["x-review-key"]'],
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
    RegulationLimitsModule,
    HeightRegulationsModule,
    SetbackModule,
    ParkingRequirementsModule,
    OpenSpaceModule,
    BuildingUseModule,
    RuleSetsModule,
    LawOpenApiModule,
    EumModule,
    LandUseLawsModule,
    ChangeServerModule,
    ChatModule,
  ],
  controllers: [AppController],
  providers: [{provide: APP_FILTER, useClass: GlobalExceptionFilter}],
})
export class AppModule {}
