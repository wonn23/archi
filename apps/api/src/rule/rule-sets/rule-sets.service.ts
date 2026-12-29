import type {
  RuleRow,
  RuleSetDetail,
  RuleSetStatusChange,
  RuleSetSummary,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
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
    return orderBy(
      rules.map((rule) => toRuleRow(type, rule)),
      ['jurisdiction', ({id}) => Number(id)],
    )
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
    return {
      ...summaries[0]!,
      note,
      basis: basis.map(({text}) => {
        const {id: textId, title, body, provision} = text
        const {law, path} = provision
        return {
          id: textId,
          sourceTitle: law.name,
          article: path,
          text: body || `${title} (파일로만 제공되는 별표)`,
        }
      }),
      rules: rules.map((rule) => toRuleRow(type, rule)),
    }
  }

  /** 초안과 확인 사이만 바꾼다. 확인하면 대조한 사람과 시각을 근거에 남기고, 되돌리면 지운다. */
  async changeStatus(id: string, change: RuleSetStatusChange): Promise<void> {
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
        ruleCount: countBySet.get(id) ?? 0,
        sourceTitles: uniq(laws.map(({name}) => name)),
        checkedBy: latest?.checkedBy ?? null,
        checkedAt: latest?.checkedAt?.toISOString() ?? null,
      }
    })
  }
}
