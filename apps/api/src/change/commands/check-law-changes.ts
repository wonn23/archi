/**
 * 법령·조례의 새 버전을 법제처에서 찾아 저장하고, 바뀐 조문과 다시 확인할 규칙을 적은 뒤 슬랙으로 알리고, 빠진 임베딩을 채운다.
 * 매일 예약 실행과 같은 일을 한다. SLACK_WEBHOOK_URL이 있으면 실제 채널에 글이 올라간다.
 * 실행: pnpm --filter @archi/api check:law-changes [--print] [법 이름...]
 *   --print  슬랙으로 보내지 않고 보낼 글을 화면에 적는다. DB에는 저장하고 임베딩도 채운다
 *   법 이름   적은 법만 확인한다. 띄어쓰기가 있으면 따옴표로 감싼다
 */
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {partition} from 'lodash'
import {ChangeJobService} from '@/change/change-job.service'
import {ChangeModule} from '@/change/change.module'

const PRINT_OPTION = '--print'

const check = async (app: INestApplicationContext) => {
  const logger = new Logger('CheckLawChanges')
  const [options, names] = partition(process.argv.slice(2), (argument) =>
    argument.startsWith('--'),
  )
  const unknown = options.filter((option) => option !== PRINT_OPTION)
  if (unknown.length > 0) {
    logger.error(`모르는 옵션입니다: ${unknown.join(', ')}`)
    process.exitCode = 1
    return
  }
  const isPrintOnly = options.includes(PRINT_OPTION)
  const result = await app
    .get(ChangeJobService)
    .run({isPrintOnly, ...(names.length > 0 && {names})})
  if (!result) {
    process.exitCode = 1
    return
  }
  const {check: checked, recordedCount, message, slackFailure} = result
  const {finishedAt, checkedCount, newVersionCount, failures} = checked
  logger.log(
    `법 ${checkedCount}개 확인, 새로 저장한 버전 ${newVersionCount}개, 새로 적은 확인할 일 ${recordedCount}건, 실패 ${failures.length}건`,
  )
  for (const {target, reason} of failures) logger.error(`${target}: ${reason}`)
  if (isPrintOnly) logger.log(message ?? '알릴 것이 없습니다')
  // 일부가 실패했음을 셸에서도 알 수 있게 한다
  const hasFailed = !finishedAt || failures.length > 0 || slackFailure !== null
  if (hasFailed) process.exitCode = 1
}

void runCommand([DatabaseModule, ChangeModule], check)
