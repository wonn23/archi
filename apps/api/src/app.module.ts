import type {IncomingMessage} from 'node:http'
import {resolve} from 'node:path'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {APP_FILTER} from '@nestjs/core'
import {LoggerModule} from 'nestjs-pino'
import {JusoModule} from '@/juso/juso.module'
import {DataGoModule} from '@/data-go/data-go.module'
import {DatabaseModule} from '@/database/database.module'
import {GlobalExceptionFilter} from '@/common/errors/global-exception.filter'
import {HeightRegulationsModule} from '@/height-regulations/height-regulations.module'
import {RegulationLimitsModule} from '@/regulation-limits/regulation-limits.module'
import {OpenSpaceModule} from '@/open-space/open-space.module'
import {ParkingRequirementsModule} from '@/parking-requirements/parking-requirements.module'
import {VworldModule} from '@/vworld/vworld.module'
import {AppController} from './app.controller'
import {LawModule} from '@/law/law.module'
import {NorthSunlightReviewModule} from '@/north-sunlight-review/north-sunlight-review.module'
import {OrdinanceModule} from './ordinance/ordinance.module'
import {InterpretationModule} from '@/interpretation/interpretation.module'
import {EumModule} from '@/eum/eum.module'
import {LandUseLawsModule} from '@/land-use-laws/land-use-laws.module'
import {LegalChangeScheduleModule} from '@/legal-change/legal-change-schedule.module'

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
    RegulationLimitsModule,
    HeightRegulationsModule,
    NorthSunlightReviewModule,
    ParkingRequirementsModule,
    OpenSpaceModule,
    LawModule,
    OrdinanceModule,
    InterpretationModule,
    EumModule,
    LandUseLawsModule,
    LegalChangeScheduleModule,
  ],
  controllers: [AppController],
  providers: [{provide: APP_FILTER, useClass: GlobalExceptionFilter}],
})
export class AppModule {}
