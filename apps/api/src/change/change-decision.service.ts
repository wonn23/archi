import {reconcileReviews} from '@/rule/review/review.service'
import {isAbolished} from '@/common/constants/revision-types'
import {
  DeletedBasisError,
  ReplacementMissingError,
  RuleSetStateError,
} from '@/common/errors/rule.error'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {RuleSet} from '@/rule/entities/rule-set.entity'
import type {LegalChangeDecision} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {type DataSource, type EntityManager, In, MoreThan, Not} from 'typeorm'
import {ChangeCheck, ChangeCheckStatus} from './entities/change-check.entity'

/** 사람이 개정을 보고 내린 판단을 적는다. 규칙의 값은 고치지 않는다. */
@Injectable()
export class ChangeDecisionService {
  constructor(@InjectDataSource() private readonly db: DataSource) {}

  /** 한 개정(law_version.id) 때문에 걸린 한 묶음의 확인할 일을 한 번에 처리하거나 '대기'로 되돌린다. */
  async decide(
    lawVersionId: string,
    ruleSetId: string,
    decision: LegalChangeDecision,
  ): Promise<void> {
    const {status, doneBy, note} = decision
    const isReopening = status === '대기'
    await this.db.transaction(async (manager) => {
      const checks = await manager.find(ChangeCheck, {
        relations: {cause: {text: true, lawVersion: true}},
        where: {
          targetRuleSetId: ruleSetId,
          status: isReopening
            ? Not(ChangeCheckStatus.대기)
            : ChangeCheckStatus.대기,
          cause: {lawVersionId},
        },
      })
      RuleSetStateError.assert(checks.length > 0)
      const doneAt = new Date()
      if (status === '영향없음') {
        await this.addBasis(manager, ruleSetId, checks, doneBy, doneAt)
      }
      if (status === '교체함') await this.assertReplacement(manager, ruleSetId)
      if (isReopening) await this.removeBasis(manager, ruleSetId, checks)
      // 그 사이 다른 사람이 처리했으면 바뀐 줄 수가 달라 모두 취소된다
      const {affected} = await manager.update(
        ChangeCheck,
        {
          id: In(checks.map(({id}) => id)),
          status: isReopening
            ? Not(ChangeCheckStatus.대기)
            : ChangeCheckStatus.대기,
        },
        isReopening
          ? {
              status: ChangeCheckStatus.대기,
              doneBy: null,
              doneAt: null,
              note: null,
            }
          : {
              status: ChangeCheckStatus[status],
              doneBy,
              doneAt,
              note: note || null,
            },
      )
      RuleSetStateError.assert(affected === checks.length)
    })
    await reconcileReviews(this.db)
  }

  // 새 글을 근거에 더해야 기준일의 글과 같다고 보아 계산에 다시 쓴다. 이어진 상위 조문만 바뀌었으면 더할 것이 없다
  private async addBasis(
    manager: EntityManager,
    ruleSetId: string,
    checks: ChangeCheck[],
    checkedBy: string,
    checkedAt: Date,
  ): Promise<void> {
    const basis = await manager.find(RuleSetBasis, {
      relations: {text: true},
      where: {ruleSetId},
    })
    const roles = new Map(
      basis.map(({text, role}) => [text.provisionId, role] as const),
    )
    const values = checks.flatMap(({cause}) => {
      const role = roles.get(cause.provisionId)
      if (!role) return []
      const isGone =
        cause.text.contentHash === DELETED_HASH ||
        isAbolished(cause.lawVersion.revisionType)
      DeletedBasisError.assert(!isGone)
      return {ruleSetId, textId: cause.textId, role, checkedBy, checkedAt}
    })
    if (values.length === 0) return
    await manager
      .createQueryBuilder()
      .insert()
      .into(RuleSetBasis)
      .values(values)
      .orIgnore()
      .execute()
  }

  // 처리하면서 더한 근거만 지운다. 처음부터 있던 근거는 대조한 시각이 달라 남는다
  private async removeBasis(
    manager: EntityManager,
    ruleSetId: string,
    checks: ChangeCheck[],
  ): Promise<void> {
    for (const {status, cause, doneAt} of checks) {
      if (status !== ChangeCheckStatus.영향없음 || doneAt === null) continue
      await manager.delete(RuleSetBasis, {
        ruleSetId,
        textId: cause.textId,
        checkedAt: doneAt,
      })
    }
  }

  // 새 묶음 없이 교체하면 그 지역의 규칙이 통째로 빠진다
  private async assertReplacement(
    manager: EntityManager,
    ruleSetId: string,
  ): Promise<void> {
    const {type, regionCode, createdAt} = await manager.findOneByOrFail(
      RuleSet,
      {id: ruleSetId},
    )
    const hasReplacement = await manager.existsBy(RuleSet, {
      type,
      regionCode,
      id: Not(ruleSetId),
      status: In(['초안', '확인']),
      createdAt: MoreThan(createdAt),
    })
    ReplacementMissingError.assert(hasReplacement)
  }
}
