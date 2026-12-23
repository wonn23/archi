/**
 * 건폐율·용적률 규칙이 근거로 쓰는 법령·조례의 본문을 법제처에서 받아 조문으로 나눠 저장한다.
 * 이미 저장한 버전은 다시 받지 않으므로, 실패한 것이 있으면 다시 실행하면 된다.
 * 법제처를 수백 번 부르므로 배포 스크립트에는 넣지 않는다.
 * 실행: pnpm --filter @archi/api sync:legal-provisions
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {getRepositoryToken, TypeOrmModule} from '@nestjs/typeorm'
import {sumBy} from 'lodash'
import {IsNull, Not, type Repository} from 'typeorm'
import {DatabaseModule} from '@/database/database.module'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {LegalProvisionModule} from './legal-provision.module'
import {LegalProvisionService} from './legal-provision.service'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(
        __dirname,
        '..',
        '..',
        `.env.${process.env.NODE_ENV || 'development'}`,
      ),
    }),
    DatabaseModule,
    LegalProvisionModule,
    TypeOrmModule.forFeature([RegulationLimitRule]),
  ],
})
class SyncModule {}

const sync = async () => {
  const app = await NestFactory.createApplicationContext(SyncModule)
  const logger = new Logger('SyncLegalProvisions')
  const rules = await app
    .get<Repository<RegulationLimitRule>>(
      getRepositoryToken(RegulationLimitRule),
    )
    .find({
      select: {id: true, officialId: true},
      where: {authorityLevel: '조례', officialId: Not(IsNull())},
      order: {id: 'ASC'},
    })
  const {saved, skippedCount, failures} = await app
    .get(LegalProvisionService)
    .sync(rules.flatMap(({officialId}) => officialId ?? []))
  logger.log(
    `새로 저장한 버전 ${saved.length}개(조문 ${sumBy(saved, 'provisionCount')}행), 이미 있던 버전 ${skippedCount}개, 실패 ${failures.length}건`,
  )
  for (const {target, reason} of failures) logger.error(`${target}: ${reason}`)
  // 일부가 실패했음을 셸에서도 알 수 있게 한다
  if (failures.length > 0) process.exitCode = 1
  await app.close()
}

void sync()
