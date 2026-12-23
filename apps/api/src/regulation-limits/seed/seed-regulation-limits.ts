/**
 * 규칙 시드를 DB에 넣는다. 이미 있는 규칙(같은 항목·용도지역·단계·지자체·시행일)은 건드리지 않는다.
 * DB에서 바꾼 검증 상태(승인 등)를 시드가 되돌리지 않게 하기 위함이다. 다만 시행 종료일이 비어 있는 규칙에는 시드의 종료일을 채우고,
 * 수치·조건이 시드와 같은 원문대조 규칙은 근거 표기(조문 위치, 원문 발췌)와 단서 안내를 시드에 맞춘다. 표기를 고쳤으면 link:regulation-limits를 다시 실행한다.
 * 실행: pnpm --filter @archi/api seed:regulation-limits
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm'
import {chunk} from 'lodash'
import {IsNull, type Repository} from 'typeorm'
import {DatabaseModule} from '@/database/database.module'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {REGULATION_LIMIT_RULE_SEEDS} from './regulation-limit-rules'
import {findSourceNotationChanges} from './source-notation'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(
        __dirname,
        '..',
        '..',
        '..',
        `.env.${process.env.NODE_ENV || 'development'}`,
      ),
    }),
    DatabaseModule,
    TypeOrmModule.forFeature([RegulationLimitRule]),
  ],
})
class SeedModule {}

// PostgreSQL은 쿼리 하나에 파라미터를 65,535개까지만 받으므로 나눠 넣는다.
const INSERT_CHUNK_SIZE = 1000

const seed = async () => {
  const app = await NestFactory.createApplicationContext(SeedModule)
  const repository = app.get<Repository<RegulationLimitRule>>(
    getRepositoryToken(RegulationLimitRule),
  )
  const before = await repository.count()
  for (const rules of chunk(REGULATION_LIMIT_RULE_SEEDS, INSERT_CHUNK_SIZE)) {
    await repository
      .createQueryBuilder()
      .insert()
      .values(
        rules.map((rule) => ({
          ...rule,
          verificationStatus: '원문대조' as const,
          extractedBy: 'AI',
        })),
      )
      .orIgnore()
      .execute()
  }
  // 뒤에 시행될 개정본이 생기면 이전 본의 종료일만 채운다. 검증 상태 등 다른 값은 건드리지 않는다.
  for (const rule of REGULATION_LIMIT_RULE_SEEDS.filter(
    (item) => item.effectiveTo,
  )) {
    await repository.update(
      {
        metric: rule.metric,
        zoningDistrict: rule.zoningDistrict,
        authorityLevel: rule.authorityLevel,
        jurisdiction: rule.jurisdiction,
        effectiveFrom: rule.effectiveFrom,
        effectiveTo: IsNull(),
      },
      {effectiveTo: rule.effectiveTo},
    )
  }
  const logger = new Logger('Seed')
  const {changes, mismatched} = findSourceNotationChanges(
    REGULATION_LIMIT_RULE_SEEDS,
    await repository.find({order: {id: 'ASC'}}),
  )
  // 수천 건일 수 있어 한 건씩 고치지 않고 쿼리 하나로 고친다
  await repository.query(
    `UPDATE "regulation_limit_rule" AS rule
     SET "sourceArticle" = item."sourceArticle", "sourceText" = item."sourceText", "provisos" = item."provisos"
     FROM unnest($1::bigint[], $2::text[], $3::text[], $4::jsonb[]) AS item("id", "sourceArticle", "sourceText", "provisos")
     WHERE rule."id" = item."id"`,
    [
      changes.map(({id}) => id),
      changes.map(({sourceArticle}) => sourceArticle),
      changes.map(({sourceText}) => sourceText),
      changes.map(({provisos}) => JSON.stringify(provisos)),
    ],
  )
  logger.log(`근거 표기나 단서 안내를 시드에 맞춘 규칙 ${changes.length}건`)
  for (const {jurisdiction, metric, zoningDistrict} of mismatched) {
    logger.warn(
      `${jurisdiction} ${zoningDistrict} ${metric}: 저장된 수치나 조건이 시드와 달라 근거 표기를 고치지 않았습니다`,
    )
  }
  const after = await repository.count()
  logger.log(
    `규칙 시드 ${REGULATION_LIMIT_RULE_SEEDS.length}건 중 ${after - before}건을 새로 넣었습니다(전체 ${after}건)`,
  )
  await app.close()
}

void seed()
