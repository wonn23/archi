/**
 * 저장된 조문의 비교용 해시(contentHash)와 삭제 여부(isDeleted)를 다시 계산한다.
 * document/utils의 content-hash.ts나 deleted-provision.ts의 계산 방법을 바꿨을 때 실행한다.
 * 법제처를 부르지 않으며 여러 번 실행해도 결과가 같다.
 * 실행: pnpm --filter @archi/api rehash:legal-provisions
 */
import {type INestApplicationContext, Logger} from '@nestjs/common'
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {DocumentModule} from '@/legal/document/document.module'
import {LegalDocumentService} from '@/legal/document/legal-document.service'

const rehash = async (app: INestApplicationContext) => {
  const {checkedCount, changedCount} = await app
    .get(LegalDocumentService)
    .rehash()
  new Logger('RehashLegalProvisions').log(
    `조문 ${checkedCount}행 중 ${changedCount}행의 해시나 삭제 여부를 고쳤습니다`,
  )
}

void runCommand([DatabaseModule, DocumentModule], rehash)
