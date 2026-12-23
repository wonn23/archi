import {Injectable, Logger} from '@nestjs/common'
import {ConfigService} from '@nestjs/config'
import {Cron} from '@nestjs/schedule'
import {LegalChangeCheckService} from './legal-change-check.service'

@Injectable()
export class LegalChangeScheduler {
  private readonly logger = new Logger(LegalChangeScheduler.name)

  constructor(
    private readonly config: ConfigService,
    private readonly checkService: LegalChangeCheckService,
  ) {}

  /** 매일 새벽 4시에 법령·조례의 새 버전을 확인한다. LEGAL_SYNC_ENABLED=true인 서버에서만 실행한다. */
  @Cron('0 4 * * *', {name: 'legal-change', timeZone: 'Asia/Seoul'})
  async run(): Promise<void> {
    if (this.config.get<string>('LEGAL_SYNC_ENABLED') !== 'true') return
    // 예약 실행은 받아 줄 호출자가 없으므로 여기서 오류 종류만 남긴다
    await this.checkService.check().catch((error: unknown) => {
      const name = error instanceof Error ? error.name : '알 수 없는 오류'
      this.logger.error(`법령 개정 확인을 마치지 못했습니다(${name})`)
    })
  }
}
