/**
 * 법령·조례의 새 버전을 법제처에서 찾아 저장하고 바뀐 조문을 기록한다. 매일 새벽 예약 실행과 같은 일을 한다.
 * 실행: pnpm --filter @archi/api check:legal-changes
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {DatabaseModule} from '@/database/database.module'
import {LegalChangeCheckService} from './legal-change-check.service'
import {LegalChangeModule} from './legal-change.module'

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
    LegalChangeModule,
  ],
})
class CheckModule {}

const check = async () => {
  const app = await NestFactory.createApplicationContext(CheckModule)
  const logger = new Logger('CheckLegalChanges')
  const run = await app.get(LegalChangeCheckService).check()
  if (run) {
    const {finishedAt, checkedCount, newVersionCount, failures} = run
    logger.log(
      `법령·조례 ${checkedCount}개 확인, 새 버전 ${newVersionCount}개, 실패 ${failures.length}건`,
    )
    for (const {target, reason} of failures) {
      logger.error(`${target}: ${reason}`)
    }
    // 일부가 실패했음을 셸에서도 알 수 있게 한다
    if (!finishedAt || failures.length > 0) process.exitCode = 1
  }
  await app.close()
}

void check()
