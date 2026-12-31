/**
 * 시행 중인 법을 조각으로 나눠 임베딩하고 provision_chunk에 저장한다. 글과 모델이 같은 조각은 건너뛰므로 다시 실행해도 된다.
 * 단어 검색에 쓰는 낱말은 벡터를 다시 만들지 않고 고친다. 낱말을 나누는 방식(search-words.ts)을 바꾸면 다시 실행한다.
 * Ollama가 켜져 있고 EMBEDDING_MODEL의 모델을 받아 두어야 한다.
 * 실행: pnpm --filter @archi/api embed:laws '국토의 계획 및 이용에 관한 법률 시행령' ['법 이름'...]
 */
import {runCommand} from '@/common/run-command'
import {DatabaseModule} from '@/database/database.module'
import {AnnexParserService} from '@/law/annex-parser.service'
import {EmbedLawsService} from '@/law/embed-laws.service'
import {LawChunkService} from '@/law/law-chunk.service'
import {LawModule} from '@/law/law.module'
import {chunkProvisions} from '@/law/utils/provision-chunks'
import {Logger} from '@nestjs/common'
import {NotFound} from 'fejl'

const logger = new Logger('EmbedLaws')

void runCommand([DatabaseModule, LawModule], async (app) => {
  const names = process.argv.slice(2)
  const isNameMissing = names.length === 0
  if (isNameMissing) {
    logger.error('임베딩할 법 이름을 적으세요')
    process.exitCode = 1
    return
  }
  const embedLawsService = app.get(EmbedLawsService)
  const annexParserService = app.get(AnnexParserService)
  const lawChunkService = app.get(LawChunkService)
  for (const name of names) {
    const startedAt = Date.now()
    const target = await embedLawsService.findEmbedTargets({name})
    NotFound.assert(target, `시행 중인 법을 찾지 못했습니다: ${name}`)
    const annexes = await annexParserService.parseAnnexes(target)
    for (const {path, issues} of annexes) {
      const hasIssues = issues.length > 0
      if (hasIssues) logger.warn(`${name} ${path}: ${issues.join(', ')}`)
    }
    const chunks = chunkProvisions(target, annexes)
    const {totalCount, embeddedCount, removedCount, rewordedCount} =
      await lawChunkService.save(chunks)
    const seconds = ((Date.now() - startedAt) / 1000).toFixed(1)
    logger.log(
      `${name}: 조각 ${totalCount}개 가운데 ${embeddedCount}개를 임베딩하고 옛 조각 ${removedCount}개를 지웠습니다. 낱말만 고친 조각은 ${rewordedCount}개입니다 (${seconds}초)`,
    )
  }
})
