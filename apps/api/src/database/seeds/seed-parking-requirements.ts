/**
 * 부설주차장 규칙 시드를 DB에 넣는다. 이미 있는 규칙(같은 지자체·시행일·호·구역)은 건드리지 않는다.
 * DB에서 바꾼 검증 상태(승인 등)를 시드가 되돌리지 않게 하기 위함이다. 시행 종료일이 비어 있으면 시드의 종료일만 채운다.
 * 실행: pnpm --filter @archi/api seed:parking-requirements
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {DataSource} from 'typeorm'
import {closeRules, insertRules, type RuleSeed} from './insert-rules'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {parkingItemKey} from '@/legal/rules/utils/item-key'
import {ParkingRequirementRule} from '@/parking-requirements/entities/parking-requirement-rule.entity'
import {PARKING_REQUIREMENT_RULE_SEEDS} from '@/parking-requirements/seed/parking-requirement-rules'

const seed = async (app: INestApplicationContext) => {
  const rules = PARKING_REQUIREMENT_RULE_SEEDS.map((rule): RuleSeed => ({
    ...rule,
    itemKey: parkingItemKey(rule),
    verificationStatus: '원문대조',
    extractedBy: 'AI',
  }))
  await app.get(DataSource).transaction(async (manager) => {
    const added = await insertRules(
      manager,
      ParkingRequirementRule,
      '부설주차장',
      rules,
    )
    await closeRules(manager, '부설주차장', rules)
    new Logger('Seed').log(
      `부설주차장 규칙 시드 ${rules.length}건 중 ${added}건을 새로 넣었습니다(전체 ${await manager.count(ParkingRequirementRule)}건)`,
    )
  })
}

void runCommand([DatabaseModule], seed)
