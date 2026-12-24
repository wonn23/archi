/**
 * 건폐율·용적률 규칙이 근거로 쓰는 법령·조례의 본문을 법제처에서 받아 조문으로 나눠 저장한다.
 * 이미 저장한 버전은 다시 받지 않으므로, 실패한 것이 있으면 다시 실행하면 된다.
 * 법제처를 수백 번 부르므로 배포 스크립트에는 넣지 않는다.
 * 실행: pnpm --filter @archi/api sync:legal-provisions
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {sumBy} from 'lodash'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {LegalDocumentCollectorService} from '@/legal/sync/legal-document-collector.service'
import {SyncTargetService} from '@/legal/sync/sync-target.service'
import {SyncModule} from '@/legal/sync/sync.module'

const sync = async (app: INestApplicationContext) => {
  const logger = new Logger('SyncLegalProvisions')
  const serialNos = await app.get(SyncTargetService).findOrdinanceSerialNos()
  const {saved, skippedCount, failures} = await app
    .get(LegalDocumentCollectorService)
    .collectAll(serialNos)
  logger.log(
    `새로 저장한 버전 ${saved.length}개(조문 ${sumBy(saved, 'provisionCount')}행), 이미 있던 버전 ${skippedCount}개, 실패 ${failures.length}건`,
  )
  for (const {target, reason} of failures) logger.error(`${target}: ${reason}`)
  // 일부가 실패했음을 셸에서도 알 수 있게 한다
  if (failures.length > 0) process.exitCode = 1
}

void runCommand([DatabaseModule, SyncModule], sync)
