/**
 * 건축조례 층수·높이 조문 시드를 building_ordinance_clause에 넣는다.
 * 이미 있는 레코드는 아직 초안일 때만 시드 내용으로 고친다. 사람이 대조·승인한 내용과 검증 상태는 되돌리지 않는다.
 * 조례가 개정되어 새 버전을 넣으면 옛 버전의 종료일을 새 시행일 전날로 적는다.
 * 실행: pnpm --filter @archi/api seed:building-ordinance-clauses (여러 번 실행해도 결과가 같다)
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
import {planClauseSeed} from './plan-clause-seed'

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
  const {inserts, updates, closes} = planClauseSeed(
    BUILDING_ORDINANCE_CLAUSE_SEEDS,
    await repository.find(),
  )
  await repository.manager.transaction(async (manager) => {
    const target = manager.getRepository(BuildingOrdinanceClause)
    await target.save(target.create(inserts), {chunk: 200})
    for (const {id, content} of updates) await target.update(id, content)
    for (const {id, effectiveTo} of closes)
      await target.update(id, {effectiveTo})
  })
  new Logger('Seed').log(
    `건축조례 조문 시드 ${BUILDING_ORDINANCE_CLAUSE_SEEDS.length}건: 새로 넣음 ${inserts.length}, 초안 고침 ${updates.length}, 옛 버전 닫음 ${closes.length}(전체 ${await repository.count()}건)`,
  )
  await app.close()
}

void seed()
