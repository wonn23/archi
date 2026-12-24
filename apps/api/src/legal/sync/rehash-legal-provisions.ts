/**
 * 저장된 조문의 비교용 해시(contentHash)를 다시 계산한다. document/utils/content-hash.ts의 계산 방법을 바꿨을 때 실행한다.
 * 법제처를 부르지 않으며 여러 번 실행해도 결과가 같다.
 * 실행: pnpm --filter @archi/api rehash:legal-provisions
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {DatabaseModule} from '@/database/database.module'
import {DocumentModule} from '@/legal/document/document.module'
import {LegalDocumentService} from '@/legal/document/legal-document.service'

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
    DocumentModule,
  ],
})
class RehashModule {}

const rehash = async () => {
  const app = await NestFactory.createApplicationContext(RehashModule)
  const {checkedCount, changedCount} = await app
    .get(LegalDocumentService)
    .rehash()
  new Logger('RehashLegalProvisions').log(
    `조문 ${checkedCount}행 중 ${changedCount}행의 해시를 고쳤습니다`,
  )
  await app.close()
}

void rehash()
