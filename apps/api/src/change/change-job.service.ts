import {reconcileReviews} from '@/rule/review/review.service'
import {waitCollectInterval} from '@/common/utils/collect-interval'
import {toErrorReason, toFailureReason} from '@/common/utils/error-reason'
import {seoulToday} from '@/common/utils/seoul-today'
import {AdministrativeRuleCollectorService} from '@/law/administrative-rule-collector.service'
import {Law} from '@/law/entities/law.entity'
import {EmbedLawsService} from '@/law/embed-laws.service'
import {LawCollectorService} from '@/law/law-collector.service'
import type {CollectResult} from '@/law/law-store.service'
import {OrdinanceCollectorService} from '@/law/ordinance-collector.service'
import type {LegalCheck, LegalCheckFailure} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {compact} from 'lodash'
import {type DataSource, In} from 'typeorm'
import {ChangeNotifierService} from './change-notifier.service'
import {ChangeRecorderService} from './change-recorder.service'
import {type ChangeState, ChangeStateService} from './change-state.service'

/** 확인 작업 전체가 멈췄을 때 실패 목록에 적는 대상 이름 */
export const WHOLE_CHECK = '법령 개정 확인 전체'

/** 빠진 임베딩을 채우는 단계가 통째로 실패했을 때 적는 대상 이름 */
export const EMBEDDING_STEP = '빠진 임베딩 채우기'

// 법제처가 막았거나 멈췄을 때 나머지 천여 건을 계속 부르지 않는다
const MAX_CONSECUTIVE_FAILURES = 10

// 서버와 명령, 여러 서버가 동시에 확인하지 않게 DB에 잡는 잠금의 번호
export const CHECK_LOCK_KEY = 20261228

export interface ChangeJobOptions {
  /** 이 이름의 법만 확인한다. 없으면 isTracked인 법 모두 */
  names?: string[]
  /** 슬랙으로 보내지 않고 보낼 글만 돌려준다. 보낸 것으로 적지 않는다 */
  isPrintOnly?: boolean
}

export interface ChangeJobResult {
  check: LegalCheck
  /** 새로 적은 확인할 일의 수 */
  recordedCount: number
  message: string | null
  slackFailure: string | null
}

/** 법령 개정 확인의 전체 순서. 매일 예약과 check:law-changes 명령이 함께 쓴다. */
@Injectable()
export class ChangeJobService {
  private readonly logger = new Logger(ChangeJobService.name)

  constructor(
    private readonly lawCollector: LawCollectorService,
    private readonly ordinanceCollector: OrdinanceCollectorService,
    private readonly ruleCollector: AdministrativeRuleCollectorService,
    private readonly embedLaws: EmbedLawsService,
    private readonly recorder: ChangeRecorderService,
    private readonly notifier: ChangeNotifierService,
    private readonly stateService: ChangeStateService,
    @InjectDataSource() private readonly db: DataSource,
  ) {}

  /** 다른 곳에서 이미 확인하고 있으면 아무 일도 하지 않고 null을 돌려준다. */
  async run(options: ChangeJobOptions = {}): Promise<ChangeJobResult | null> {
    // 잠금은 잡은 연결이 끊기면 저절로 풀린다. 확인이 도는 동안 연결 하나를 쥐고 있는다
    const runner = this.db.createQueryRunner()
    try {
      const [lock] = (await runner.query(
        'SELECT pg_try_advisory_lock($1) AS locked',
        [CHECK_LOCK_KEY],
      )) as {locked: boolean}[]
      if (!lock?.locked) {
        this.logger.warn('법령 개정을 이미 확인하고 있어 실행하지 않습니다')
        return null
      }
      return await this.check(options)
        .catch(async (error: unknown) => {
          const reason = toErrorReason(error)
          if (!options.isPrintOnly) {
            await this.notifier.notifyFailure({target: WHOLE_CHECK, reason})
          }
          throw error
        })
        .finally(() =>
          runner.query('SELECT pg_advisory_unlock($1)', [CHECK_LOCK_KEY]),
        )
    } finally {
      await runner.release()
    }
  }

  private async check(options: ChangeJobOptions): Promise<ChangeJobResult> {
    const {names, isPrintOnly = false} = options
    const today = seoulToday()
    const startedAt = new Date().toISOString()
    const versionIdBefore = await this.notifier.findLastVersionId()
    const saved = await this.stateService.read()
    // 처음 확인할 때 이미 저장돼 있던 버전은 알린 것으로 본다. 도중에 멈춰도 기준이 남게 먼저 적는다
    const state: ChangeState = saved ?? {
      lastCheck: null,
      lastFinishedAt: null,
      slackFailure: null,
      lastVersionId: versionIdBefore,
      remindedThrough: today,
      waiting: [],
      baselineVersionId: versionIdBefore,
    }
    await this.stateService.write(state)

    // 1. 새 버전을 받아 저장한다
    const laws = await this.db.getRepository(Law).find({
      where: {isTracked: true, ...(names && {name: In(names)})},
      order: {kind: 'ASC', id: 'ASC'},
    })
    const {failures, isStopped, savedCount} = await this.collectAll(laws)
    // 2. 앞 버전과 비교해 바뀐 조문과 확인할 규칙을 적는다. 일부를 받지 못했어도 저장된 것은 비교한다
    const recordedCount = await this.recorder
      .record(today)
      .catch((error: unknown) => {
        failures.push({target: WHOLE_CHECK, reason: toErrorReason(error)})
        return null
      })
    await reconcileReviews(this.db)
    const isCompleted = !isStopped && recordedCount !== null
    const finishedAt = isCompleted ? new Date().toISOString() : null
    const check: LegalCheck = {
      startedAt,
      finishedAt,
      checkedCount: laws.length,
      newVersionCount: savedCount,
      failures,
    }
    // 몇 개만 확인한 것으로 매일 확인을 마친 것처럼 보이지 않게 한다
    const isPartial = names !== undefined
    const checked: ChangeState = {
      ...(recordedCount === null
        ? state
        : await this.notifier.addWaiting(state, today)),
      ...(!isPartial && {
        lastCheck: check,
        lastFinishedAt: finishedAt ?? state.lastFinishedAt,
      }),
    }
    // 3. 저장이 모두 끝난 뒤에 알린다. 알리다가 멈춰도 다음에 다시 보내도록 먼저 적는다
    await this.stateService.write(checked)
    const {message, state: notified} = await this.notifier.notify(
      checked,
      failures,
      today,
      isPrintOnly,
    )
    await this.stateService.write(notified)
    // 4. 시행일이 돼 새로 쓰이는 조문은 임베딩이 없어 질문 검색에서 빠지므로 채운다.
    // 별표 파일을 읽다가 서버가 멈춰도 개정은 알렸도록 맨 뒤에 둔다
    const embeddingMessage = await this.fillEmbeddings(isPrintOnly, names)
    const {slackFailure} = notified
    return {
      check,
      recordedCount: recordedCount ?? 0,
      message: compact([message, embeddingMessage]).join('\n\n') || null,
      slackFailure,
    }
  }

  // 개정 확인은 이미 끝났으므로 임베딩이 실패해도 던지지 않고 알린다. 채우지 못한 것이 있으면 보낸 글을 돌려준다
  private async fillEmbeddings(
    isPrintOnly: boolean,
    names?: readonly string[],
  ): Promise<string | null> {
    return this.embedLaws
      .embedMissing(names)
      .then(() => this.notifier.notifyUnembedded(isPrintOnly))
      .catch(async (error: unknown) => {
        const reason = toErrorReason(error)
        this.logger.error(`빠진 임베딩을 채우지 못했습니다: ${reason}`)
        if (!isPrintOnly) {
          await this.notifier.notifyFailure({target: EMBEDDING_STEP, reason})
        }
        return null
      })
  }

  // 법제처는 가끔 응답하지 않거나 404를 준다. 끝까지 돈 뒤 실패한 것만 한 번 더 받고, 그래도 안 되는 것을 실패로 남긴다
  private async collectAll(laws: readonly Law[]) {
    const first = await this.collectEach(laws)
    if (first.isStopped || first.failed.length === 0) return first
    const again = await this.collectEach(first.failed)
    return {...again, savedCount: first.savedCount + again.savedCount}
  }

  // 법제처 서버에 부담을 주지 않도록 하나씩 차례로 받고, 하나가 실패해도 나머지는 계속한다
  private async collectEach(laws: readonly Law[]) {
    const failures: LegalCheckFailure[] = []
    const failed: Law[] = []
    let savedCount = 0
    let consecutiveFailures = 0
    for (const law of laws) {
      const result = await this.collect(law).catch((error: unknown) => {
        const reason = toFailureReason(error)
        this.logger.warn(`${law.name} 확인 실패: ${reason}`)
        failures.push({target: law.name, reason})
        failed.push(law)
        return null
      })
      savedCount += result?.savedDates.length ?? 0
      consecutiveFailures = result ? 0 : consecutiveFailures + 1
      const isStopped = consecutiveFailures >= MAX_CONSECUTIVE_FAILURES
      if (isStopped) {
        failures.unshift({
          target: WHOLE_CHECK,
          reason: `${consecutiveFailures}개 법이 잇달아 실패해 멈췄습니다`,
        })
        return {failures, failed, isStopped, savedCount}
      }
      await waitCollectInterval()
    }
    return {failures, failed, isStopped: false, savedCount}
  }

  private collect(law: Law): Promise<CollectResult> {
    const {kind} = law
    if (kind === '법령') return this.lawCollector.update(law)
    if (kind === '자치법규') return this.ordinanceCollector.update(law)
    return this.ruleCollector.update(law)
  }
}
