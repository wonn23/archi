import {ABOLITION_TYPES} from '@/common/constants/revision-types'
import {toErrorReason} from '@/common/utils/error-reason'
import {withAdvisoryLock} from '@/database/advisory-lock'
import {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {LegalChangeNotifierService} from '@/legal/change/legal-change-notifier.service'
import {LegalChangeRecorderService} from '@/legal/change/legal-change-recorder.service'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import type {LegalCheckFailure} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, IsNull, MoreThanOrEqual, Not, Repository} from 'typeorm'
import {LegalDocumentCollectorService} from './legal-document-collector.service'
import {SyncTargetService} from './sync-target.service'

/** 확인 작업 전체가 멈췄을 때 실패 목록에 적는 대상 이름 */
export const WHOLE_CHECK = '법령 개정 확인 전체'

// 서버와 명령이 동시에 확인하지 않게 하는 PostgreSQL 권고 잠금 번호. 프로세스가 죽으면 잠금도 풀린다
const LOCK_KEY = 20261224

/** 법령 개정 확인의 전체 순서. 예약 실행과 check:legal-changes 명령이 함께 쓴다. */
@Injectable()
export class LegalChangeJobService {
  private readonly logger = new Logger(LegalChangeJobService.name)

  constructor(
    private readonly targetService: SyncTargetService,
    private readonly collector: LegalDocumentCollectorService,
    private readonly recorder: LegalChangeRecorderService,
    private readonly notifier: LegalChangeNotifierService,
    @InjectRepository(LegalSyncRun)
    private readonly runs: Repository<LegalSyncRun>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
  ) {}

  /** 앞선 실행이 끝나지 않아 시작하지 않았으면 null. 작업 전체가 실패하면 알린 뒤 오류를 그대로 던진다 */
  async run(): Promise<LegalSyncRun | null> {
    const run = await withAdvisoryLock(
      this.runs.manager.connection,
      LOCK_KEY,
      () => this.runSteps(),
    ).catch(async (error: unknown) => {
      const reason = toErrorReason(error)
      this.logger.error(`${WHOLE_CHECK} 실패: ${reason}`)
      // 확인 작업 전체가 실패해도 알린다. 알리지 않으면 개정이 없는 날과 구분할 수 없다
      await this.notifier.notifyFailure({target: WHOLE_CHECK, reason})
      throw error
    })
    if (!run) this.logger.warn('앞선 확인이 끝나지 않아 시작하지 않습니다')
    return run
  }

  private async runSteps(): Promise<LegalSyncRun> {
    const isFirst = !(await this.runs.existsBy({finishedAt: Not(IsNull())}))
    const run = await this.runs.save(
      this.runs.create({startedAt: new Date(), finishedAt: null}),
    )
    const {startedAt} = run
    const firstRunStartedAt = isFirst ? await this.findFirstStart() : null
    const failures: LegalCheckFailure[] = []
    const fail = (target: string) => (error: unknown) => {
      const reason = toErrorReason(error)
      this.logger.warn(`${target} 확인 실패: ${reason}`)
      failures.push({target, reason})
      return null
    }

    // 1. 확인할 법령·조례를 정한다
    const targets = await this.targetService
      .findTargets()
      .catch(fail(WHOLE_CHECK))
    // 2. 새 버전을 받는다. 법제처 서버에 부담을 주지 않도록 하나씩 차례로 받고, 하나가 실패해도 나머지는 계속한다
    for (const target of targets ?? []) {
      await this.collector.collectTarget(target).catch(fail(target.label))
    }
    // 3. 앞 버전과 비교해 바뀐 조문을 기록한다
    const recorded = await this.recorder
      .record(firstRunStartedAt)
      .catch(fail(WHOLE_CHECK))
    // 알리다가 멈춰도 확인한 결과가 남도록 먼저 저장한다
    const isCompleted = targets !== null && recorded !== null
    const checked = await this.runs.save({
      ...run,
      finishedAt: isCompleted ? new Date() : null,
      checkedCount: targets?.length ?? 0,
      newVersionCount: await this.countNewVersions(startedAt),
      failures,
    })
    // 4. 슬랙으로 알린다
    return this.runs.save({
      ...checked,
      ...(await this.notifier.notify(checked)),
    })
  }

  // 처음 확인이 중간에 멈춰 다시 실행했어도 맨 처음 시작한 일시를 쓴다. 멈춘 실행이 찾은 새 버전을 알린 것으로 적지 않기 위함이다
  private async findFirstStart(): Promise<Date | null> {
    const [first] = await this.runs.find({order: {id: 'ASC'}, take: 1})
    return first?.startedAt ?? null
  }

  private countNewVersions(startedAt: Date): Promise<number> {
    return this.documents.countBy([
      {contentFetchedAt: MoreThanOrEqual(startedAt)},
      {
        revisionType: In(ABOLITION_TYPES),
        createdAt: MoreThanOrEqual(startedAt),
      },
    ])
  }
}
