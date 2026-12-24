import {toErrorReason} from '@/common/utils/error-reason'
import {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {
  LegalChangeNotifierService,
  type NotifyResult,
} from '@/legal/change/legal-change-notifier.service'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {Repository} from 'typeorm'
import {
  LegalChangeCheckService,
  WHOLE_CHECK,
} from './legal-change-check.service'

/** 개정을 확인하고 슬랙으로 알린다. 예약 실행과 check:legal-changes 명령이 함께 쓴다. */
@Injectable()
export class LegalChangeJobService {
  private readonly logger = new Logger(LegalChangeJobService.name)

  constructor(
    private readonly checkService: LegalChangeCheckService,
    private readonly notifier: LegalChangeNotifierService,
    @InjectRepository(LegalSyncRun)
    private readonly runs: Repository<LegalSyncRun>,
  ) {}

  /** 앞선 실행이 끝나지 않아 시작하지 않았으면 null. 작업 전체가 실패하면 알린 뒤 오류를 그대로 던진다 */
  async run(): Promise<LegalSyncRun | null> {
    return this.checkAndNotify().catch(async (error: unknown) => {
      const reason = toErrorReason(error)
      this.logger.error(`${WHOLE_CHECK} 실패: ${reason}`)
      // 확인 작업 전체가 실패해도 알린다. 알리지 않으면 개정이 없는 날과 구분할 수 없다
      await this.notifier.notifyFailure({target: WHOLE_CHECK, reason})
      throw error
    })
  }

  private async checkAndNotify(): Promise<LegalSyncRun | null> {
    const run = await this.checkService.check()
    if (!run) return null
    const result: NotifyResult = await this.notifier.notify(run.failures)
    return this.runs.save({...run, ...result})
  }
}
