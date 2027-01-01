/**
 * 시행 중인 법을 조각으로 나눠 임베딩하고 provision_chunk에 저장한다. 글과 모델이 같은 조각은 건너뛰므로 멈춰도 다시 실행하면 이어서 한다.
 * 단어 검색에 쓰는 낱말은 벡터를 다시 만들지 않고 고친다. 낱말을 나누는 방식(search-words.ts)을 바꾸면 다시 실행한다.
 * Ollama가 켜져 있고 EMBEDDING_MODEL의 모델을 받아 두어야 한다.
 * 실행: pnpm --filter @archi/api embed:laws '국토의 계획 및 이용에 관한 법률 시행령' ['법 이름'...]
 * 정해 둔 법령(embed-law-ids.ts)과 저장한 행정규칙·자치법규 모두: pnpm --filter @archi/api embed:laws --all
 * 개정이 시행돼 일부 조문의 임베딩이 빠진 법만: pnpm --filter @archi/api embed:laws --missing
 *   빠진 조문만 임베딩한다. 매일 법령 개정을 확인할 때도 같은 일을 한다
 * 종료 코드: 모두 저장하면 0, 일부가 실패하면 1, 연달아 실패해 멈추면 2
 */
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {EMBED_LAW_IDS} from '@/law/constants/embed-law-ids'
import {type EmbedScope, EmbedLawsService} from '@/law/embed-laws.service'
import {LawChunkService} from '@/law/law-chunk.service'
import {LawModule} from '@/law/law.module'
import {Logger} from '@nestjs/common'

const logger = new Logger('EmbedLaws')

void runCommand([DatabaseModule, LawModule], async (app) => {
  const names = process.argv.slice(2)
  const isNameMissing = names.length === 0
  if (isNameMissing) {
    logger.error('임베딩할 법 이름이나 --all, --missing을 적으세요')
    process.exitCode = 1
    return
  }
  const isAll = names.includes('--all')
  const isMissingOnly = names.includes('--missing')
  const embedLawsService = app.get(EmbedLawsService)
  const findScope = async (): Promise<EmbedScope> => {
    if (isAll) return embedLawsService.findScope(EMBED_LAW_IDS)
    if (!isMissingOnly) return embedLawsService.findByNames(names)
    const laws = await app.get(LawChunkService).findUnembeddedLaws()
    return {laws, missing: []}
  }
  const {laws, missing} = await findScope()
  const hasMissing = missing.length > 0
  if (hasMissing)
    logger.warn(`시행 중인 본문이 없어 뺐습니다: ${missing.join(', ')}`)
  const {failures, isStopped} = await embedLawsService.embedAll(laws, {
    isMissingOnly,
  })
  for (const {name, reason} of failures) logger.error(`${name}: ${reason}`)
  logger.log(`법 ${laws.length}개 가운데 ${failures.length}개가 실패했습니다`)
  const isIncomplete = hasMissing || failures.length > 0
  if (isIncomplete) process.exitCode = 1
  if (isStopped) {
    logger.error('연달아 실패해 멈췄습니다. 다시 실행하면 이어서 합니다')
    process.exitCode = 2
  }
})
