import {Injectable} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {Cron, CronExpression} from '@nestjs/schedule'
import {LegalChangeJobService} from './legal-change-job.service'

@Injectable()
export class LegalChangeScheduler {
  constructor(
    private readonly config: ConfigService,
    private readonly job: LegalChangeJobService,
  ) {}

  /** 매일 새벽 4시에 법령·조례의 새 버전을 확인하고 슬랙으로 알린다. LEGAL_SYNC_ENABLED=true인 서버에서만 실행한다. */
  @Cron(CronExpression.EVERY_DAY_AT_4AM, {
    name: 'legal-change',
    timeZone: 'Asia/Seoul',
  })
  async run(): Promise<void> {
    if (this.config.get<string>('LEGAL_SYNC_ENABLED') !== 'true') return
    // 실패는 작업 안에서 기록하고 알렸다. 예약 실행은 오류를 받아 줄 호출자가 없다
    await this.job.run().catch(() => null)
  }
}
