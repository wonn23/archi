/**
 * 공개공지 규칙 시드를 DB에 넣는다. 이미 있는 규칙(같은 지자체·시행일·조)은 건드리지 않는다.
 * DB에서 바꾼 검증 상태(승인 등)를 시드가 되돌리지 않게 하기 위함이다. 시행 종료일이 비어 있으면 시드의 종료일만 채운다.
 * 실행: pnpm --filter @archi/api seed:open-space
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {DataSource} from 'typeorm'
import {closeRules, insertRules, type RuleSeed} from './insert-rules'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {OpenSpaceRule} from '@/open-space/entities/open-space-rule.entity'
import {OPEN_SPACE_RULE_SEEDS} from '@/open-space/seed/open-space-rules'

const seed = async (app: INestApplicationContext) => {
  const rules = OPEN_SPACE_RULE_SEEDS.map((rule): RuleSeed => ({
    ...rule,
    extractedBy: 'AI',
  }))
  await app.get(DataSource).transaction(async (manager) => {
    const added = await insertRules(manager, OpenSpaceRule, '공개공지', rules)
    await closeRules(manager, '공개공지', rules)
    new Logger('Seed').log(
      `공개공지 규칙 시드 ${rules.length}건 중 ${added}건을 새로 넣었습니다(전체 ${await manager.count(OpenSpaceRule)}건)`,
    )
  })
}

void runCommand([DatabaseModule], seed)
