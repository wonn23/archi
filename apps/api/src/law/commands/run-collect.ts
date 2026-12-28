import {type INestApplicationContext, Logger} from '@nestjs/common'
import {runCommand} from '@/common/run-command'
import {waitCollectInterval} from '@/common/utils/collect-interval'
import {toErrorReason} from '@/common/utils/error-reason'
import {DatabaseModule} from '@/database/database.module'
import type {CollectResult} from '@/law/law-store.service'
import {LawModule} from '@/law/law.module'

/** 하나를 저장하고 화면에 남길 결과를 돌려준다. id는 "이름@번호"로 적었을 때만 있다 */
export type CollectOne = (
  app: INestApplicationContext,
  name: string,
  id?: string,
) => Promise<string>

export const toCollectSummary = (result: CollectResult): string => {
  const {versionCount, savedDates} = result
  return `시행 중·시행 예정 버전 ${versionCount}개, 새로 저장한 본문 ${savedDates.length}개`
}

/** 명령줄에 적은 이름마다 collect를 실행한다. 하나가 실패해도 나머지는 계속한다. */
export const runCollect = (context: string, collect: CollectOne) =>
  runCommand([DatabaseModule, LawModule], async (app) => {
    const logger = new Logger(context)
    const targets = process.argv.slice(2)
    if (targets.length === 0) {
      logger.error('저장할 이름을 적으세요')
      process.exitCode = 1
    }
    for (const target of targets) {
      const [name = '', id] = target.split('@')
      await collect(app, name, id)
        .then((result) => logger.log(`${target}: ${result}`))
        .catch((error: unknown) => {
          // 못 찾은 이유는 고를 번호를 알려 주므로 함께 적는다. 그 밖의 message에는 인증키가 든 주소가 있을 수 있다
          const isNotFound =
            error instanceof Error && /NotFound/.test(error.constructor.name)
          const reason = isNotFound ? error.message : toErrorReason(error)
          logger.error(`${target}: ${reason}`)
          // 일부가 실패했음을 셸에서도 알 수 있게 한다
          process.exitCode = 1
        })
      await waitCollectInterval()
    }
  })
