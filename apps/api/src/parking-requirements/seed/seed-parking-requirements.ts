/**
 * 부설주차장 규칙 시드를 DB에 넣는다. 이미 있는 규칙(같은 지자체·시행일·호·구역)은 건드리지 않는다.
 * DB에서 바꾼 검증 상태(승인 등)를 시드가 되돌리지 않게 하기 위함이다. 시행 종료일이 비어 있으면 시드의 종료일만 채운다.
 * 실행: pnpm --filter @archi/api seed:parking-requirements
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm'
import {chunk} from 'lodash'
import {IsNull, type Repository} from 'typeorm'
import {DatabaseModule} from '@/database/database.module'
import {ParkingRequirementRule} from '@/parking-requirements/entities/parking-requirement-rule.entity'
import {PARKING_REQUIREMENT_RULE_SEEDS} from './parking-requirement-rules'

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
    TypeOrmModule.forFeature([ParkingRequirementRule]),
  ],
})
class SeedModule {}

// PostgreSQL은 쿼리 하나에 파라미터를 65,535개까지만 받으므로 나눠 넣는다.
const INSERT_CHUNK_SIZE = 1000

const seed = async () => {
  const app = await NestFactory.createApplicationContext(SeedModule)
  const repository = app.get<Repository<ParkingRequirementRule>>(
    getRepositoryToken(ParkingRequirementRule),
  )
  const before = await repository.count()
  for (const rules of chunk(
    PARKING_REQUIREMENT_RULE_SEEDS,
    INSERT_CHUNK_SIZE,
  )) {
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
  for (const rule of PARKING_REQUIREMENT_RULE_SEEDS) {
    const {jurisdiction, effectiveFrom, itemKey, region, effectiveTo} = rule
    if (effectiveTo === null) continue
    await repository.update(
      {jurisdiction, effectiveFrom, itemKey, region, effectiveTo: IsNull()},
      {effectiveTo},
    )
  }
  const after = await repository.count()
  new Logger('Seed').log(
    `부설주차장 규칙 시드 ${PARKING_REQUIREMENT_RULE_SEEDS.length}건 중 ${after - before}건을 새로 넣었습니다(전체 ${after}건)`,
  )
  await app.close()
}

void seed()
