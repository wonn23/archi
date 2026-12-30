import {
  reviewEnabled,
  attachReviewStates,
  emptyCounts,
} from '@/rule/review/review-state'
import {RuleReview} from '@/rule/entities/rule-review.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import type {CurrentRule} from '@/rule/rule-query.service'
import type {IndividualReviewStatus} from '@archi/types'
import type {
  RuleRow,
  RuleSetDetail,
  RuleSetStatusChange,
  RuleSetSummary,
} from '@archi/types'
import {ConflictException, Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {groupBy, maxBy, orderBy, uniq} from 'lodash'
import {type DataSource, In, IsNull, Not} from 'typeorm'
import {RuleSetStateError} from '@/common/errors/rule.error'
import {seoulToday} from '@/common/utils/seoul-today'
import {
  ChangeCheck,
  ChangeCheckStatus,
} from '@/change/entities/change-check.entity'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {RuleSet, type RuleSetType} from '@/rule/entities/rule-set.entity'
import {Rule} from '@/rule/entities/rule.entity'
import {RuleQueryService} from '@/rule/rule-query.service'
import {regionName} from '@/rule/utils/region-name'
import {toRuleRow} from './utils/to-rule-row'

const REVIEWABLE: RuleSet['status'][] = ['초안', '확인']

/** 운영 화면에서 규칙을 원문과 대조하고 확인 상태를 적는다. 규칙의 값은 고치지 않는다. */
@Injectable()
export class RuleSetsService {
  constructor(
    @InjectDataSource() private readonly db: DataSource,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /** 한 종류의 규칙 전체. 지자체 순서로, 한 지자체 안에서는 저장한 순서(별표의 호 순서)로 돌려준다. */
  async getRules(type: RuleSetType): Promise<RuleRow[]> {
    const rules = await this.ruleQueryService.findCurrentRules({
      type,
      referenceDate: seoulToday(),
      includesDrafts: true,
    })
    const rows = await this.reviewRows(type, rules)
    return orderBy(rows, ['jurisdiction', ({id}) => Number(id)])
  }

  private async reviewRows(
    type: RuleSetType,
    rules: CurrentRule[],
  ): Promise<RuleRow[]> {
    if (!reviewEnabled()) return rules.map((rule) => toRuleRow(type, rule))
    const states = await attachReviewStates(this.db.manager, rules)
    return rules.map((rule, index) => {
      const review = states[index]
      const status = review.status === '확인' ? '확인' : '초안'
      return {
        ...toRuleRow(type, {...rule, status, reviewStatus: review.status}),
        review,
      }
    })
  }

  async getRuleSets(): Promise<RuleSetSummary[]> {
    const ruleSets = await this.db.getRepository(RuleSet).find()
    const summaries = await this.toSummaries(ruleSets)
    return orderBy(summaries, ['type', 'jurisdiction', ({id}) => Number(id)])
  }

  async getRuleSet(id: string): Promise<RuleSetDetail> {
    const ruleSet = await this.db.getRepository(RuleSet).findOneBy({id})
    NotFound.assert(ruleSet, '규칙 묶음을 찾을 수 없습니다')
    const {type, note} = ruleSet
    const [summaries, basis, rules] = await Promise.all([
      this.toSummaries([ruleSet]),
      this.db.getRepository(RuleSetBasis).find({
        relations: {text: {provision: {law: true}}},
        where: {ruleSetId: id},
        order: {id: 'ASC'},
      }),
      this.ruleQueryService.findCurrentRules({
        type,
        ruleSetId: id,
        referenceDate: seoulToday(),
        includesDrafts: true,
      }),
    ])
    const rows = await this.reviewRows(type, rules)
    const visible = new Set(rows.map((row) => row.id))
    const missing = reviewEnabled() && summaries[0]!.ruleCount > rows.length
    const excludedRules = missing
      ? (
          await this.db.manager.find(Rule, {
            select: {id: true},
            where: {ruleSetId: id},
          })
        )
          .filter((rule) => !visible.has(rule.id))
          .map((rule) => ({
            id: rule.id,
            reason:
              ruleSet.status === '폐기'
                ? '폐기'
                : ruleSet.status === '미수집'
                  ? '미수집'
                  : '기준일에 시행 중인 판본 없음',
          }))
      : []
    const known = new Set(basis.map((link) => link.textId))
    const extra = uniq(
      rules.flatMap((row) => [
        ...row.currentBasisIds,
        ...(row.pendingBasisIds ?? []),
      ]),
    ).filter((textId) => !known.has(textId))
    const extraTexts =
      reviewEnabled() && extra.length
        ? await this.db.manager.find(ProvisionText, {
            relations: {provision: {law: true}},
            where: {id: In(extra)},
          })
        : []
    return {
      excludedRules,
      ...summaries[0]!,
      note,
      basis: [...basis.map((link) => link.text), ...extraTexts].map((text) => {
        const {id: textId, title, body, provision} = text
        const {law, path} = provision
        return {
          id: textId,
          sourceTitle: law.name,
          article: path,
          text: body || `${title} (파일로만 제공되는 별표)`,
        }
      }),
      rules: rows,
    }
  }

  /** 초안과 확인 사이만 바꾼다. 확인하면 대조한 사람과 시각을 근거에 남기고, 되돌리면 지운다. */
  async changeStatus(id: string, change: RuleSetStatusChange): Promise<void> {
    if (reviewEnabled())
      throw new ConflictException('규칙별로 원문을 대조한 뒤 개별 확인하세요.')
    const {status, checkedBy} = change
    const ruleSet = await this.db.getRepository(RuleSet).findOneBy({id})
    NotFound.assert(ruleSet, '규칙 묶음을 찾을 수 없습니다')
    await this.db.transaction(async (manager) => {
      const {affected} = await manager.update(
        RuleSet,
        {id, status: In(REVIEWABLE.filter((item) => item !== status))},
        {status},
      )
      RuleSetStateError.assert(affected === 1)
      if (status === '확인') {
        await manager.update(
          RuleSetBasis,
          {ruleSetId: id, checkedAt: IsNull()},
          {checkedBy, checkedAt: new Date()},
        )
        return
      }
      // 개정을 보고 영향없음으로 더한 근거는 그 처리를 되돌릴 때만 지운다
      const handled = await manager.find(ChangeCheck, {
        relations: {cause: true},
        where: {targetRuleSetId: id, status: ChangeCheckStatus.영향없음},
      })
      await manager.update(
        RuleSetBasis,
        {
          ruleSetId: id,
          textId: Not(In(handled.map(({cause}) => cause.textId))),
        },
        {checkedBy: null, checkedAt: null},
      )
    })
  }

  private async toSummaries(ruleSets: RuleSet[]): Promise<RuleSetSummary[]> {
    const ids = ruleSets.map(({id}) => id)
    const [counts, basis] = await Promise.all([
      this.db
        .getRepository(Rule)
        .createQueryBuilder('rule')
        .select('rule.ruleSetId', 'ruleSetId')
        .addSelect('COUNT(*)', 'count')
        .where('rule.ruleSetId = ANY(:ids)', {ids})
        .groupBy('rule.ruleSetId')
        .getRawMany<{ruleSetId: string; count: string}>(),
      this.db.getRepository(RuleSetBasis).find({
        select: {
          id: true,
          ruleSetId: true,
          checkedBy: true,
          checkedAt: true,
          text: {
            id: true,
            provision: {id: true, law: {id: true, name: true, kind: true}},
          },
        },
        relations: {text: {provision: {law: true}}},
        where: {ruleSetId: In(ids)},
        order: {id: 'ASC'},
      }),
    ])
    const countsBySet = new Map<string, ReturnType<typeof emptyCounts>>()
    if (reviewEnabled()) {
      const records = await this.db.manager
        .createQueryBuilder(Rule, 'r')
        .leftJoin(RuleReview, 'v', 'v.ruleId = r.id')
        .select('r.ruleSetId', 'id')
        .addSelect('v.status', 'status')
        .addSelect('COUNT(*)', 'count')
        .where('r.ruleSetId = ANY(:ids)', {ids})
        .groupBy('r.ruleSetId')
        .addGroupBy('v.status')
        .getRawMany<{
          id: string
          status: IndividualReviewStatus | null
          count: string
        }>()
      for (const {id, status, count} of records) {
        const tally = countsBySet.get(id) ?? emptyCounts()
        tally[status ?? '초안'] += Number(count)
        countsBySet.set(id, tally)
      }
    }
    // 개정 수집과 재검토 이력 생성 사이에도 화면의 확인 건수를 현재 근거로 제한한다.
    const checkedSets = ruleSets.filter(({id}) => countsBySet.get(id)?.확인)
    for (const type of uniq(checkedSets.map((set) => set.type))) {
      const targets = checkedSets.filter((set) => set.type === type)
      const selected = new Set(targets.map((set) => set.id))
      const rules = await this.ruleQueryService.findCurrentRules({
        type,
        referenceDate: seoulToday(),
        includesDrafts: true,
        ruleSetId: targets.length === 1 ? targets[0].id : undefined,
      })
      const rows = rules.filter((row) => selected.has(row.ruleSetId))
      const states = await attachReviewStates(this.db.manager, rows)
      const valid = new Map<string, number>()
      rows.forEach(({ruleSetId}, i) => {
        const confirmed = states[i].status === '확인'
        if (confirmed) valid.set(ruleSetId, (valid.get(ruleSetId) ?? 0) + 1)
      })
      for (const {id} of targets) {
        const counts = countsBySet.get(id)!
        const confirmed = Math.min(counts.확인, valid.get(id) ?? 0)
        counts.재검토필요 += counts.확인 - confirmed
        counts.확인 = confirmed
      }
    }
    const countBySet = new Map(
      counts.map(({ruleSetId, count}) => [ruleSetId, Number(count)]),
    )
    const basisBySet = groupBy(basis, 'ruleSetId')
    return ruleSets.map(({id, type, regionCode, status}) => {
      const own = basisBySet[id] ?? []
      const laws = own.map(({text}) => text.provision.law)
      const ordinance = laws.find(({kind}) => kind === '자치법규')
      const latest =
        status === '확인'
          ? maxBy(own, ({checkedAt}) => checkedAt?.getTime() ?? 0)
          : undefined
      return {
        id,
        type,
        jurisdiction: regionName(regionCode, ordinance?.name ?? ''),
        status,
        reviewCounts: reviewEnabled()
          ? (countsBySet.get(id) ?? emptyCounts())
          : undefined,
        ruleCount: countBySet.get(id) ?? 0,
        sourceTitles: uniq(laws.map(({name}) => name)),
        checkedBy: latest?.checkedBy ?? null,
        checkedAt: latest?.checkedAt?.toISOString() ?? null,
      }
    })
  }
}
