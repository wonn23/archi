/**
 * 이미 조문을 저장한 법령·조례에 나중에 생긴 값(장·절·서식·부칙, 원문 순서, 원본 응답)을 채운다.
 * 법제처에서 본문을 다시 받지만 있던 조문의 id, path, 글, contentHash는 바꾸지 않는다. 다시 받은 조문이 저장된 것과 다르면 고치지 않고 알린다.
 * 이미 채운 버전은 건너뛰므로, 실패한 것이 있으면 다시 실행하면 된다.
 * 실행: pnpm --filter @archi/api fill:legal-documents [일련번호 ...]   일련번호를 주면 그 버전만 채운다
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {getRepositoryToken} from '@nestjs/typeorm'
import {In, IsNull, Not, type Repository} from 'typeorm'
import {toErrorReason} from '@/common/utils/error-reason'
import {DatabaseModule} from '@/database/database.module'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalDocumentCollectorService} from './legal-document-collector.service'
import {SyncModule} from './sync.module'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(
        __dirname,
        '..',
        '..',
        '..',
        `.env.${process.env.NODE_ENV || 'development'}`,
      ),
    }),
    DatabaseModule,
    SyncModule,
  ],
})
class CommandModule {}

const fill = async () => {
  const app = await NestFactory.createApplicationContext(CommandModule)
  const logger = new Logger('FillLegalDocuments')
  const collector = app.get(LegalDocumentCollectorService)
  const serialNos = process.argv.slice(2)
  const documents = await app
    .get<Repository<LegalDocument>>(getRepositoryToken(LegalDocument), {
      strict: false,
    })
    .find({
      where: {
        contentFetchedAt: Not(IsNull()),
        rawResponse: IsNull(),
        ...(serialNos.length > 0 && {serialNo: In(serialNos)}),
      },
      order: {id: 'ASC'},
    })
  let [filledCount, addedCount] = [0, 0]
  // 법제처 서버에 부담을 주지 않도록 하나씩 차례로 받고, 하나가 실패해도 나머지는 계속한다
  for (const document of documents) {
    const {name, localGovernment, serialNo} = document
    const label = `${name}(${localGovernment ?? '법령'}, ${serialNo})`
    const result = await collector
      .fillContent(document)
      .catch((error: unknown) => {
        logger.error(`${label}: ${toErrorReason(error)}`)
        return null
      })
    if (!result) continue
    const {mismatchedPaths} = result
    if (mismatchedPaths.length > 0) {
      logger.error(
        `${label}: 저장된 조문과 달라 고치지 않음 - ${mismatchedPaths.slice(0, 5).join(', ')}`,
      )
      continue
    }
    filledCount++
    addedCount += result.addedCount
  }
  logger.log(
    `${documents.length}개 버전 중 ${filledCount}개를 채움(새 행 ${addedCount}개), 채우지 못함 ${documents.length - filledCount}개`,
  )
  // 일부가 실패했음을 셸에서도 알 수 있게 한다
  if (filledCount < documents.length) process.exitCode = 1
  await app.close()
}

void fill()
