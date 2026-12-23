import {Module} from '@nestjs/common'
import {ScheduleModule} from '@nestjs/schedule'
import {LegalChangeModule} from './legal-change.module'
import {LegalChangeScheduler} from './legal-change.scheduler'

/** 서버에서만 가져온다. 명령으로 실행할 때는 예약 실행이 필요 없다. */
@Module({
  imports: [ScheduleModule.forRoot(), LegalChangeModule],
  providers: [LegalChangeScheduler],
})
export class LegalChangeScheduleModule {}
