import {LawModule} from '@/law/law.module'
import {Module} from '@nestjs/common'
import {ScheduleModule} from '@nestjs/schedule'
import {ChangeDiffService} from './change-diff.service'
import {ChangeJobService} from './change-job.service'
import {ChangeNotifierService} from './change-notifier.service'
import {ChangeQueryService} from './change-query.service'
import {ChangeRecorderService} from './change-recorder.service'
import {ChangeScheduler} from './change.scheduler'
import {ChangeStateService} from './change-state.service'
import {LegalChangesController} from './legal-changes.controller'
import {LegalChangesService} from './legal-changes.service'
import {SlackService} from './slack.service'

/** 법령 개정 확인. 명령으로 실행할 때는 화면용 API와 예약이 필요 없다. */
@Module({
  imports: [LawModule],
  providers: [
    ChangeDiffService,
    ChangeRecorderService,
    ChangeQueryService,
    ChangeStateService,
    ChangeNotifierService,
    ChangeJobService,
    SlackService,
  ],
  exports: [ChangeJobService, ChangeQueryService, ChangeStateService],
})
export class ChangeModule {}

/** 서버에서만 가져온다. */
@Module({
  imports: [ScheduleModule.forRoot(), ChangeModule],
  controllers: [LegalChangesController],
  providers: [LegalChangesService, ChangeScheduler],
})
export class ChangeServerModule {}
