/**
 * 건축조례 층수·높이 조문 시드를 building_ordinance_clause에 넣는다.
 * 이미 있는 레코드(같은 관할·시행일·조항·항목·종류)는 건드리지 않는다. DB에서 바꾼 검증 상태를 시드가 되돌리지 않게 하기 위함이다.
 * 실행: pnpm --filter @archi/api exec nest build && node apps/api/dist/regulation-limits/seed/seed-building-ordinance-clauses.js
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm'
import type {Repository} from 'typeorm'
import {DatabaseModule} from '@/database/database.module'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {BUILDING_ORDINANCE_CLAUSE_SEEDS} from './building-ordinances/clauses'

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
    TypeOrmModule.forFeature([BuildingOrdinanceClause]),
  ],
})
class SeedModule {}

const seed = async () => {
  const app = await NestFactory.createApplicationContext(SeedModule)
  const repository = app.get<Repository<BuildingOrdinanceClause>>(
    getRepositoryToken(BuildingOrdinanceClause),
  )
  const before = await repository.count()
  await repository
    .createQueryBuilder()
    .insert()
    .values(BUILDING_ORDINANCE_CLAUSE_SEEDS)
    .orIgnore()
    .execute()
  const after = await repository.count()
  new Logger('Seed').log(
    `건축조례 조문 시드 ${BUILDING_ORDINANCE_CLAUSE_SEEDS.length}건 중 ${after - before}건을 새로 넣었습니다(전체 ${after}건)`,
  )
  await app.close()
}

void seed()
