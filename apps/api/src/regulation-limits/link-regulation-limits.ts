/**
 * 건폐율·용적률 규칙을 근거 조문(legal_provision)에 연결한다. 수치를 확인한 그 버전의 조문을 가리킨다.
 * 버전·조문·원문이 모두 맞을 때만 연결하고, 연결하지 못한 규칙은 이유와 함께 표로 출력한다. 수치와 원문은 고치지 않는다.
 * 여러 번 실행해도 결과가 같다. sync:legal-provisions를 먼저 실행해야 한다.
 * 실행: pnpm --filter @archi/api link:regulation-limits
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {TypeOrmModule} from '@nestjs/typeorm'
import {countBy} from 'lodash'
import {DatabaseModule} from '@/database/database.module'
import {Law} from '@/law/entities/laws.entity'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {RegulationLimitLinkService} from './regulation-limit-link.service'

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
    TypeOrmModule.forFeature([
      RegulationLimitRule,
      LegalProvision,
      Law,
      Ordinance,
    ]),
  ],
  providers: [RegulationLimitLinkService],
})
class LinkModule {}

const link = async () => {
  const app = await NestFactory.createApplicationContext(LinkModule)
  const {ruleCount, changedCount, unlinked} = await app
    .get(RegulationLimitLinkService)
    .linkAll()
  if (unlinked.length > 0) {
    console.table(
      unlinked.map(({jurisdiction, metric, sourceArticle, reason}) => ({
        지자체: jurisdiction,
        항목: metric,
        조문: sourceArticle,
        이유: reason,
      })),
    )
    console.table(countBy(unlinked, 'reason'))
  }
  new Logger('LinkRegulationLimits').log(
    `규칙 ${ruleCount}건 중 ${ruleCount - unlinked.length}건 연결, ${unlinked.length}건 연결 안 됨(이번에 바뀐 연결 ${changedCount}건)`,
  )
  await app.close()
}

void link()
