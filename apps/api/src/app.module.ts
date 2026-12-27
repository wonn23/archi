import type {IncomingMessage} from 'node:http'
import {Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {APP_FILTER} from '@nestjs/core'
import {envFilePaths} from '@/common/env-files'
import {LoggerModule} from 'nestjs-pino'
import {JusoModule} from '@/juso/juso.module'
import {DataGoModule} from '@/data-go/data-go.module'
import {DatabaseModule} from '@/database/database.module'
import {GlobalExceptionFilter} from '@/common/errors/global-exception.filter'
import {HeightRegulationsModule} from '@/height-regulations/height-regulations.module'
import {RegulationLimitsModule} from '@/regulation-limits/regulation-limits.module'
import {BuildingUseModule} from '@/building-use/building-use.module'
import {OpenSpaceModule} from '@/open-space/open-space.module'
import {SetbackModule} from '@/setback/setback.module'
import {ParkingRequirementsModule} from '@/parking-requirements/parking-requirements.module'
import {VworldModule} from '@/vworld/vworld.module'
import {AppController} from './app.controller'
import {LawOpenApiModule} from '@/legal/law-open-api/law-open-api.module'
import {NorthSunlightReviewModule} from '@/north-sunlight-review/north-sunlight-review.module'
import {EumModule} from '@/eum/eum.module'
import {LandUseLawsModule} from '@/land-use-laws/land-use-laws.module'
import {LegalScheduleModule} from '@/legal/sync/legal-schedule.module'
import {
  integrated,
  localOnly,
  recoverySource,
} from '@/legal/integrated/settings'
import {IntegratedModule} from '@/legal/integrated/integrated.module'
import {TransitionModule} from '@/legal/integrated/transition.module'
import {SyncModule} from '@/legal/sync/sync.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: envFilePaths(),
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
    BuildingUseModule,
    OpenSpaceModule,
    SetbackModule,
    LawOpenApiModule,
    EumModule,
    LandUseLawsModule,
    // 개발의 법규 DB와 복구용 원본에는 예약 작업이 쓰지 않는다
    localOnly() || recoverySource() ? SyncModule : LegalScheduleModule,
    ...(integrated() ? [IntegratedModule] : []),
    ...(localOnly() ? [TransitionModule] : []),
  ],
  controllers: [AppController],
  providers: [{provide: APP_FILTER, useClass: GlobalExceptionFilter}],
})
export class AppModule {}
