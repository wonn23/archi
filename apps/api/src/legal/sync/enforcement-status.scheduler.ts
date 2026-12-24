import {toErrorReason} from '@/common/utils/error-reason'
import {LegalDocumentService} from '@/legal/document/legal-document.service'
import {Injectable, Logger, type OnApplicationBootstrap} from '@nestjs/common'
import {Cron, CronExpression} from '@nestjs/schedule'

@Injectable()
export class EnforcementStatusScheduler implements OnApplicationBootstrap {
  private readonly logger = new Logger(EnforcementStatusScheduler.name)

  constructor(private readonly documentService: LegalDocumentService) {}

  /** 서버가 꺼져 있던 사이에 지난 시행일을 반영한다. */
  async onApplicationBootstrap(): Promise<void> {
    await this.run()
  }

  /** 날짜가 바뀌면 시행 상태를 다시 계산한다. 법제처를 부르지 않으므로 LEGAL_SYNC_ENABLED와 관계없이 실행한다. */
  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT, {
    name: 'enforcement-status',
    timeZone: 'Asia/Seoul',
  })
  async run(): Promise<void> {
    // 실패해도 서버는 켜져야 한다. 다음 실행에서 다시 계산한다
    await this.documentService
      .refreshStatuses()
      .then((count) => {
        if (count > 0) this.logger.log(`시행 상태가 바뀐 버전 ${count}개`)
      })
      .catch((error: unknown) =>
        this.logger.error(`시행 상태 갱신 실패: ${toErrorReason(error)}`),
      )
  }
}
