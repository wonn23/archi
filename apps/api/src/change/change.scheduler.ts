import {toErrorReason} from '@/common/utils/error-reason'
import {Injectable, Logger} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {Cron, CronExpression} from '@nestjs/schedule'
import {ChangeJobService} from './change-job.service'

@Injectable()
export class ChangeScheduler {
  private readonly logger = new Logger(ChangeScheduler.name)

  constructor(
    private readonly config: ConfigService,
    private readonly job: ChangeJobService,
  ) {}

  /** 매일 새벽 4시(한국 시간)에 법령 개정을 확인한다. LAW_CHECK_ENABLED=true인 서버에서만 실행한다. */
  @Cron(CronExpression.EVERY_DAY_AT_4AM, {
    name: 'law-change',
    timeZone: 'Asia/Seoul',
  })
  async run(): Promise<void> {
    if (this.config.get<string>('LAW_CHECK_ENABLED') !== 'true') return
    // 예약 실행은 오류를 받아 줄 호출자가 없다
    await this.job.run().catch((error: unknown) => {
      this.logger.error(`법령 개정 확인 실패: ${toErrorReason(error)}`)
    })
  }
}
