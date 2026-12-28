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
import {AnnexModule} from '@/legal/annex/annex.module'
import {LawOpenApiModule} from '@/law-open-api/law-open-api.module'
import {RegulationLimitsModule} from '@/regulation-limits/regulation-limits.module'
import {HeightRegulationsModule} from '@/height-regulations/height-regulations.module'
import {SetbackModule} from '@/setback/setback.module'
import {ParkingRequirementsModule} from '@/parking-requirements/parking-requirements.module'
import {OpenSpaceModule} from '@/open-space/open-space.module'
import {BuildingUseModule} from '@/building-use/building-use.module'
import {EumModule} from '@/eum/eum.module'
import {LandUseLawsModule} from '@/land-use-laws/land-use-laws.module'
import {IntegratedModule} from '@/legal/integrated/integrated.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFilePath(),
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
    RegulationLimitsModule,
    HeightRegulationsModule,
    SetbackModule,
    ParkingRequirementsModule,
    OpenSpaceModule,
    BuildingUseModule,
    LawOpenApiModule,
    AnnexModule,
    EumModule,
    LandUseLawsModule,
    IntegratedModule,
  ],
  controllers: [AppController],
  providers: [{provide: APP_FILTER, useClass: GlobalExceptionFilter}],
})
export class AppModule {}
