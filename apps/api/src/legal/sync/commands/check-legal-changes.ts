/**
 * 법령·조례의 새 버전을 법제처에서 찾아 저장하고 바뀐 조문을 기록한 뒤 슬랙으로 알린다. 매일 새벽 예약 실행과 같은 일을 한다.
 * SLACK_WEBHOOK_URL이 있으면 실제 채널에 글이 올라간다. 보내지 않으려면 SLACK_WEBHOOK_URL= 을 앞에 붙여 실행한다.
 * 실행: pnpm --filter @archi/api check:legal-changes
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {LegalChangeJobService} from '@/legal/sync/legal-change-job.service'
import {SyncModule} from '@/legal/sync/sync.module'

const check = async (app: INestApplicationContext) => {
  const logger = new Logger('CheckLegalChanges')
  const run = await app
    .get(LegalChangeJobService)
    .run()
    .catch(() => {
      // 실패 내용은 작업 안에서 기록했다
      process.exitCode = 1
      return null
    })
  if (run) {
    const {finishedAt, checkedCount, newVersionCount, failures, slackResult} =
      run
    logger.log(
      `법령·조례 ${checkedCount}개 확인, 새 버전 ${newVersionCount}개, 실패 ${failures.length}건, 슬랙 ${slackResult}`,
    )
    for (const {target, reason} of failures) {
      logger.error(`${target}: ${reason}`)
    }
    // 일부가 실패했음을 셸에서도 알 수 있게 한다
    if (!finishedAt || failures.length > 0 || slackResult === '전송실패')
      process.exitCode = 1
  }
}

void runCommand([DatabaseModule, SyncModule], check)
