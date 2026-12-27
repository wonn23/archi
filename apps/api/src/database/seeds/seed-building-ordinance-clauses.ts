/**
 * 건축조례 층수·높이 조문 시드를 building_ordinance_clause에 넣는다.
 * 이미 있는 레코드는 아직 초안일 때만 시드 내용으로 고친다. 사람이 대조·승인한 내용과 검증 상태는 되돌리지 않는다.
 * 조례가 개정되어 새 버전을 넣으면 옛 버전의 종료일을 새 시행일 전날로 적는다.
 * 실행: pnpm --filter @archi/api seed:building-ordinance-clauses (여러 번 실행해도 결과가 같다)
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {omit, pick} from 'lodash'
import {DataSource} from 'typeorm'
import {insertRules, type RuleSeed} from './insert-rules'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {Rule} from '@/legal/rules/entities/rule.entity'
import {clauseItemKey} from '@/legal/rules/utils/item-key'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {BUILDING_ORDINANCE_CLAUSE_SEEDS} from '@/regulation-limits/seed/building-ordinances/clauses'
import type {BuildingOrdinanceClauseSeed} from '@/regulation-limits/seed/building-ordinances/clause'
import {planClauseSeed} from '@/regulation-limits/seed/plan-clause-seed'
import {toFlatClause} from '@/regulation-limits/utils/flat-clause'

// 조문 내용 가운데 rule에 두는 것
const SOURCE_FIELDS = ['promulgationNo', 'sourceText', 'sourceUrl'] as const

const toRuleSeed = (clause: BuildingOrdinanceClauseSeed): RuleSeed => {
  const {ordinanceTitle, article, ...values} = clause
  return {
    ...values,
    authorityLevel: '조례',
    itemKey: clauseItemKey(clause),
    sourceTitle: ordinanceTitle,
    sourceArticle: article,
  }
}

const seed = async (app: INestApplicationContext) => {
  await app.get(DataSource).transaction(async (manager) => {
    const stored = await manager.find(BuildingOrdinanceClause, {
      relations: {rule: true},
    })
    const {inserts, updates, closes} = planClauseSeed(
      BUILDING_ORDINANCE_CLAUSE_SEEDS,
      stored.map(toFlatClause),
    )
    await insertRules(
      manager,
      BuildingOrdinanceClause,
      '높이일조',
      inserts.map(toRuleSeed),
    )
    for (const {id, content} of updates) {
      const {ordinanceTitle} = content
      await manager.update(Rule, id, {
        ...pick(content, SOURCE_FIELDS),
        sourceTitle: ordinanceTitle,
      })
      await manager.update(
        BuildingOrdinanceClause,
        id,
        omit(content, [...SOURCE_FIELDS, 'ordinanceTitle']),
      )
    }
    for (const {id, effectiveTo} of closes) {
      await manager.update(Rule, id, {effectiveTo})
    }
    new Logger('Seed').log(
      `건축조례 조문 시드 ${BUILDING_ORDINANCE_CLAUSE_SEEDS.length}건: 새로 넣음 ${inserts.length}, 초안 고침 ${updates.length}, 옛 버전 닫음 ${closes.length}(전체 ${await manager.count(BuildingOrdinanceClause)}건)`,
    )
  })
}

void runCommand([DatabaseModule], seed)
