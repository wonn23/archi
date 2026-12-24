/**
 * 대지 안의 공지 규칙 시드를 DB에 넣는다. 이미 있는 규칙(같은 지자체·시행일·별표 위치)은 건드리지 않는다.
 * DB에서 바꾼 검증 상태(승인 등)를 시드가 되돌리지 않게 하기 위함이다. 시행 종료일이 비어 있으면 시드의 종료일만 채운다.
 * 실행: pnpm --filter @archi/api seed:setback
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm'
import {chunk} from 'lodash'
import {IsNull, type Repository} from 'typeorm'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {SetbackRule} from '@/setback/entities/setback-rule.entity'
import {SETBACK_RULE_SEEDS} from '@/setback/seed/setback-rules'

// PostgreSQL은 쿼리 하나에 파라미터를 65,535개까지만 받으므로 나눠 넣는다.
const INSERT_CHUNK_SIZE = 1000

const seed = async (app: INestApplicationContext) => {
  const repository = app.get<Repository<SetbackRule>>(
    getRepositoryToken(SetbackRule),
  )
  const before = await repository.count()
  for (const rules of chunk(SETBACK_RULE_SEEDS, INSERT_CHUNK_SIZE)) {
    await repository
      .createQueryBuilder()
      .insert()
      .values(rules.map((rule) => ({...rule, extractedBy: 'AI'})))
      .orIgnore()
      .execute()
  }
  for (const rule of SETBACK_RULE_SEEDS) {
    const {jurisdiction, effectiveFrom, itemKey, effectiveTo} = rule
    if (effectiveTo === null) continue
    await repository.update(
      {jurisdiction, effectiveFrom, itemKey, effectiveTo: IsNull()},
      {effectiveTo},
    )
  }
  const after = await repository.count()
  new Logger('Seed').log(
    `대지 안의 공지 규칙 시드 ${SETBACK_RULE_SEEDS.length}건 중 ${after - before}건을 새로 넣었습니다(전체 ${after}건)`,
  )
}

void runCommand([DatabaseModule, TypeOrmModule.forFeature([SetbackRule])], seed)
