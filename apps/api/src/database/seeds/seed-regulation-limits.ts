/**
 * 규칙 시드를 DB에 넣는다. 이미 있는 규칙(같은 항목·용도지역·단계·지자체·시행일)은 건드리지 않는다.
 * DB에서 바꾼 검증 상태(승인 등)를 시드가 되돌리지 않게 하기 위함이다. 다만 시행 종료일이 비어 있는 규칙에는 시드의 종료일을 채우고,
 * 수치·조건이 시드와 같은 원문대조 규칙은 근거 표기(조문 위치, 원문 발췌)와 단서 안내를 시드에 맞춘다. 표기를 고쳤으면 link:regulation-limits를 다시 실행한다.
 * 실행: pnpm --filter @archi/api seed:regulation-limits
 */
import type {RegulationAuthorityLevel} from '@archi/types'
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {DataSource} from 'typeorm'
import {closeRules, insertRules, type RuleSeed} from './insert-rules'
import {repairOrdinanceProvisions} from './repair-ordinance-provisions'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {toFlatRule} from '@/legal/rules/utils/flat-rule'
import {limitItemKey} from '@/legal/rules/utils/item-key'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {REGULATION_LIMIT_RULE_SEEDS} from '@/regulation-limits/seed/regulation-limit-rules'
import {findSourceNotationChanges} from '@/regulation-limits/seed/source-notation'

const RULE_TYPE = '건폐율용적률'

const seed = async (app: INestApplicationContext) => {
  const rules = REGULATION_LIMIT_RULE_SEEDS.map((rule): RuleSeed => ({
    ...rule,
    itemKey: limitItemKey(rule),
    verificationStatus: '원문대조',
    extractedBy: 'AI',
  }))
  const logger = new Logger('Seed')
  const dataSource = app.get(DataSource)
  await dataSource.transaction(repairOrdinanceProvisions)
  await dataSource.transaction(async (manager) => {
    const added = await insertRules(
      manager,
      RegulationLimitRule,
      RULE_TYPE,
      rules,
    )
    // 뒤에 시행될 개정본이 생기면 이전 본의 종료일만 채운다. 검증 상태 등 다른 값은 건드리지 않는다.
    await closeRules(manager, RULE_TYPE, rules)
    const stored = await manager.find(RegulationLimitRule, {
      relations: {rule: true},
      order: {ruleId: 'ASC'},
    })
    const {changes, mismatched} = findSourceNotationChanges(
      REGULATION_LIMIT_RULE_SEEDS,
      stored.map((row) =>
        toFlatRule<RegulationLimitRule, RegulationAuthorityLevel>(row),
      ),
    )
    // 수천 건일 수 있어 한 건씩 고치지 않고 쿼리 하나로 고친다
    const ids = changes.map(({id}) => id)
    await manager.query(
      `UPDATE "rule"
       SET "sourceArticle" = item."sourceArticle", "sourceText" = item."sourceText"
       FROM unnest($1::bigint[], $2::text[], $3::text[]) AS item("id", "sourceArticle", "sourceText")
       WHERE "rule"."id" = item."id"`,
      [
        ids,
        changes.map(({sourceArticle}) => sourceArticle),
        changes.map(({sourceText}) => sourceText),
      ],
    )
    await manager.query(
      `UPDATE "regulation_limit_rule" AS detail
       SET "provisos" = item."provisos"
       FROM unnest($1::bigint[], $2::jsonb[]) AS item("id", "provisos")
       WHERE detail."ruleId" = item."id"`,
      [ids, changes.map(({provisos}) => JSON.stringify(provisos))],
    )
    logger.log(`근거 표기나 단서 안내를 시드에 맞춘 규칙 ${changes.length}건`)
    for (const {jurisdiction, metric, zoningDistrict} of mismatched) {
      logger.warn(
        `${jurisdiction} ${zoningDistrict} ${metric}: 저장된 수치나 조건이 시드와 달라 근거 표기를 고치지 않았습니다`,
      )
    }
    logger.log(
      `규칙 시드 ${rules.length}건 중 ${added}건을 새로 넣었습니다(전체 ${stored.length}건)`,
    )
  })
}

void runCommand([DatabaseModule], seed)
