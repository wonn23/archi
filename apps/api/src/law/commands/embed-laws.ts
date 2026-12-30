/**
 * 오늘 시행 중인 법의 조문과 별표 글을 읽는다. 청킹과 임베딩은 아직 하지 않고, 읽은 개수와 못 읽은 별표만 알린다.
 * 실행: pnpm --filter @archi/api embed:laws
 */
import {runCommand} from '@/common/run-command'
import {toFailureReason} from '@/common/utils/error-reason'
import {DatabaseModule} from '@/database/database.module'
import {EmbedLawsService} from '@/law/embed-laws.service'
import {LawModule} from '@/law/law.module'
import {Logger} from '@nestjs/common'

void runCommand([DatabaseModule, LawModule], async (app) => {
  const logger = new Logger('EmbedLaws')
  const service = app.get(EmbedLawsService)
  let readCount = 0
  let failedCount = 0
  for await (const {law, provisions} of service.findEmbedTargets()) {
    for (const provision of provisions) {
      // 파일 하나를 못 읽어도 나머지는 계속한다
      await service
        .readProvisionText(provision)
        .then(() => {
          readCount += 1
        })
        .catch((error: unknown) => {
          failedCount += 1
          logger.warn(
            `${law.name} ${provision.path}: ${toFailureReason(error)}`,
          )
        })
    }
  }
  logger.log(`읽은 조문·별표 ${readCount}개, 못 읽은 별표 ${failedCount}개`)
})
