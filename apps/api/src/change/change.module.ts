import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {LawModule} from '@/law/law.module'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {Rule} from '@/rule/entities/rule.entity'
import {Module} from '@nestjs/common'
import {ScheduleModule} from '@nestjs/schedule'
import {TypeOrmModule} from '@nestjs/typeorm'
import {ChangeDecisionService} from './change-decision.service'
import {ChangeDiffService} from './change-diff.service'
import {ChangeJobService} from './change-job.service'
import {ChangeNotifierService} from './change-notifier.service'
import {ChangeQueryService} from './change-query.service'
import {ChangeRecorderService} from './change-recorder.service'
import {ChangeScheduler} from './change.scheduler'
import {ChangeStateService} from './change-state.service'
import {ChangeCheck} from './entities/change-check.entity'
import {LegalChangesController} from './legal-changes.controller'
import {LegalChangesService} from './legal-changes.service'
import {SlackService} from './slack.service'

/** 법령 개정 확인. 명령으로 실행할 때는 화면용 API와 예약이 필요 없다. */
@Module({
  imports: [
    LawModule,
    TypeOrmModule.forFeature([
      LawVersion,
      LawVersionProvision,
      ProvisionText,
      ChangeCheck,
      RuleSetBasis,
      Rule,
    ]),
  ],
  providers: [
    ChangeDiffService,
    ChangeRecorderService,
    ChangeQueryService,
    ChangeStateService,
    ChangeNotifierService,
    ChangeJobService,
    SlackService,
  ],
  exports: [
    ChangeJobService,
    ChangeQueryService,
    ChangeRecorderService,
    ChangeStateService,
  ],
})
export class ChangeModule {}

/** 서버에서만 가져온다. */
@Module({
  imports: [ScheduleModule.forRoot(), ChangeModule],
  controllers: [LegalChangesController],
  providers: [LegalChangesService, ChangeDecisionService, ChangeScheduler],
})
export class ChangeServerModule {}
