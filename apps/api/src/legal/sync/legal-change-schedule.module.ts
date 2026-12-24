import {Module} from '@nestjs/common'
import {ScheduleModule} from '@nestjs/schedule'
import {DocumentModule} from '@/legal/document/document.module'
import {EnforcementStatusScheduler} from './enforcement-status.scheduler'
import {LegalChangeScheduler} from './legal-change.scheduler'
import {SyncModule} from './sync.module'

/** 서버에서만 가져온다. 명령으로 실행할 때는 예약 실행이 필요 없다. */
@Module({
  imports: [ScheduleModule.forRoot(), DocumentModule, SyncModule],
  providers: [LegalChangeScheduler, EnforcementStatusScheduler],
})
export class LegalChangeScheduleModule {}
