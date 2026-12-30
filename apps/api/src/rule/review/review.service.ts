import {Cron} from '@nestjs/schedule'
import {RuleSet} from '@/rule/entities/rule-set.entity'
import {randomUUID, timingSafeEqual} from 'node:crypto'
import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {type DataSource, type EntityManager, In} from 'typeorm'
import type {
  IndividualReview,
  IndividualReviewEvent,
  IndividualReviewStatus,
} from '@archi/types'
import {ChangeCheck} from '@/change/entities/change-check.entity'
import {seoulToday} from '@/common/utils/seoul-today'
import {LawVersion} from '@/law/entities/law-version.entity'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {Rule} from '@/rule/entities/rule.entity'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {RuleReview} from '@/rule/entities/rule-review.entity'
import {RuleReviewEvent} from '@/rule/entities/rule-review-event.entity'
import {RuleReviewBasis} from '@/rule/entities/rule-review-basis.entity'
import {RuleQueryService, type CurrentRule} from '@/rule/rule-query.service'
import type {ReviewDto} from './review.dto'
import {attachReviewStates, reviewEnabled, reviewSnapshot} from './review-state'

const conflict = () =>
  new ConflictException(
    '검수 상태 또는 근거가 바뀌었습니다. 새로고침 후 다시 대조하세요.',
  )

const authorize = (key?: string) => {
  const expected = Buffer.from(process.env.RULE_REVIEW_KEY ?? '')
  const supplied = Buffer.from(key ?? '')
  const authorized =
    reviewEnabled() &&
    expected.length === supplied.length &&
    timingSafeEqual(expected, supplied)
  if (!authorized) throw new ForbiddenException('검수 권한을 확인하세요.')
}

const queryFor = (manager: EntityManager) =>
  new RuleQueryService(
    manager.getRepository(Rule),
    manager.getRepository(LawVersion),
    manager.getRepository(LawVersionProvision),
    manager.getRepository(RuleSetBasis),
    manager.getRepository(ChangeCheck),
  )

const writeReview = async (
  manager: EntityManager,
  ruleId: string,
  previousStatus: IndividualReviewStatus,
  state: Pick<IndividualReview, 'version' | 'token' | 'basisIds'>,
  decision: {
    status: IndividualReviewStatus
    reason: string
    checkedBy: string
    requestId: string
  },
  snapshot: Record<string, unknown>,
) => {
  const {status, checkedBy, reason, requestId} = decision
  const {version, token, basisIds} = state
  const record = {
    ruleId,
    status,
    version: version + 1,
    token,
    basisIds,
    checkedBy,
    checkedAt: new Date(),
    reason,
  }
  const event = await manager.save(RuleReviewEvent, {
    ...record,
    previousStatus,
    requestId,
    snapshot,
  })
  const hasBasis = basisIds.length > 0
  if (hasBasis)
    await manager.insert(
      RuleReviewBasis,
      basisIds.map((textId) => ({eventId: event.id, textId})),
    )
  await manager.save(RuleReview, record)
}

export const verifyDecision = (state: IndividualReview, change: ReviewDto) => {
  const {version, token, status, reason} = change
  const stale =
    state.version !== version ||
    state.token !== token ||
    state.status === '폐기'
  if (stale) throw conflict()
  const isConfirm = status === '확인'
  const requiresReason = !isConfirm && !reason.trim()
  if (requiresReason) throw new BadRequestException('처리 사유를 입력하세요.')
  if (isConfirm && state.blockedReason)
    throw new ConflictException(state.blockedReason)
  const invalidReset = status === '초안' && state.status !== '확인'
  const repeated = status === state.status
  if (invalidReset || repeated) throw conflict()
}

@Injectable()
export class ReviewService {
  private readonly logger = new Logger(ReviewService.name)

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  // 수집 없이 시행일만 지난 경우에도 재검토 이력을 남긴다.
  @Cron('0 0 0 * * *', {timeZone: 'Asia/Seoul'})
  async onApplicationBootstrap() {
    const isRequested = process.env.RULE_REVIEW_ENABLED === 'true'
    if (isRequested && !reviewEnabled())
      this.logger.warn(
        'RULE_REVIEW_KEY가 없거나 32바이트보다 짧아 개별 검수를 켜지 않습니다.',
      )
    await reconcileReviews(this.db)
  }

  async history(
    ruleId: string,
    key?: string,
  ): Promise<IndividualReviewEvent[]> {
    authorize(key)
    const events = await this.db.manager.find(RuleReviewEvent, {
      where: {ruleId},
      order: {version: 'DESC'},
    })
    return events.map(
      ({
        status,
        previousStatus,
        checkedBy,
        checkedAt,
        version,
        reason,
        basisIds,
      }) => ({
        status,
        previousStatus,
        checkedBy: checkedBy ?? '',
        checkedAt: checkedAt?.toISOString() ?? '',
        version,
        reason: reason ?? '',
        basisIds,
      }),
    )
  }

  async change(ruleId: string, change: ReviewDto, key?: string) {
    authorize(key)
    const {requestId, status, checkedBy, reason, token, version} = change
    await this.db.transaction(async (manager) => {
      // 판본 교체와 저장의 순서를 정하고, 요청 재전송도 한 번만 기록한다.
      await manager.query("SET LOCAL lock_timeout = '4s'")
      await manager.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
        requestId,
      ])
      const previous = await manager.findOneBy(RuleReviewEvent, {requestId})
      if (previous) {
        const same =
          previous.ruleId === ruleId &&
          previous.status === status &&
          previous.checkedBy === checkedBy &&
          previous.reason === reason &&
          previous.token === token &&
          previous.version === version + 1
        if (!same) throw conflict()
        return
      }
      await manager.query(
        'LOCK TABLE rule_set, rule_set_basis, law_version, law_version_provision, provision_text, change_check IN SHARE MODE',
      )
      const rule = await manager.findOne(Rule, {
        where: {id: ruleId},
        lock: {mode: 'pessimistic_write'},
      })
      if (!rule) throw new NotFoundException('규칙을 찾을 수 없습니다.')
      const {ruleSetId} = rule
      const set = await manager.findOneByOrFail(RuleSet, {id: ruleSetId})
      const current = await queryFor(manager).findCurrentRules({
        type: set.type,
        ruleSetId,
        referenceDate: seoulToday(),
        includesDrafts: true,
      })
      const row = current.find((item) => item.rule.id === ruleId)
      if (!row) throw conflict()
      const [state] = await attachReviewStates(manager, [row])
      verifyDecision(state, change)
      const prior = await manager.findOneBy(RuleReview, {ruleId})
      await writeReview(
        manager,
        ruleId,
        prior?.status ?? '초안',
        state,
        change,
        reviewSnapshot(row),
      )
    })
  }
}

// 변경된 현행 근거에 연결된 확인 건만 재검토로 전환한다. 조회 시에도 같은 검사를 하므로 예약 실행 사이에 낡은 값을 확정하지 않는다.
export const reconcileReviews = async (db: DataSource) => {
  if (!reviewEnabled()) return
  const checked = await db.manager.findBy(RuleReview, {status: '확인'})
  const empty = checked.length === 0
  if (empty) return
  const rules = await db.manager.find(Rule, {
    relations: {ruleSet: true},
    where: {id: In(checked.map(({ruleId}) => ruleId))},
  })
  const sets = new Map(rules.map(({ruleSet}) => [ruleSet.id, ruleSet.type]))
  for (const [ruleSetId, type] of sets) {
    await db.transaction(async (manager) => {
      const rows = await queryFor(manager).findCurrentRules({
        ruleSetId,
        type,
        referenceDate: seoulToday(),
        includesDrafts: true,
      })
      const states = await attachReviewStates(manager, rows)
      const byRule = new Map<
        string,
        {row: CurrentRule; state: IndividualReview}
      >(rows.map((row, index) => [row.rule.id, {row, state: states[index]}]))
      for (const {id: ruleId} of rules.filter(
        (rule) => rule.ruleSetId === ruleSetId,
      )) {
        const item = byRule.get(ruleId)
        const affected = !item || item.state.status === '재검토필요'
        if (!affected) continue
        const saved = await manager.findOne(RuleReview, {
          where: {ruleId},
          lock: {mode: 'pessimistic_write'},
        })
        const current =
          saved?.status === '확인' &&
          saved.version === checked.find((r) => r.ruleId === ruleId)?.version
        if (!current || !saved) continue
        await writeReview(
          manager,
          ruleId,
          saved.status,
          item?.state ?? saved,
          {
            status: '재검토필요',
            checkedBy: '시스템',
            requestId: randomUUID(),
            reason: '규칙 또는 근거 변경으로 재검토 필요',
          },
          item ? reviewSnapshot(item.row) : {ruleId, missing: true},
        )
      }
    })
  }
}
