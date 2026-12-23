/**
 * 슬랙 수신 웹훅이 연결되는지 한 줄을 보내 확인한다. 실제 채널에 글이 올라간다.
 * 실행: pnpm --filter @archi/api slack:test
 */
import {resolve} from 'node:path'
import {Logger, Module} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {toErrorReason} from '@/common/utils/error-reason'
import {SlackModule} from './slack.module'
import {SlackService} from './slack.service'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: resolve(
        __dirname,
        '..',
        '..',
        `.env.${process.env.NODE_ENV || 'development'}`,
      ),
    }),
    SlackModule,
  ],
})
class SlackTestModule {}

const test = async () => {
  const app = await NestFactory.createApplicationContext(SlackTestModule)
  const logger = new Logger('SlackTest')
  const slack = app.get(SlackService)
  const isSent =
    slack.isConfigured() &&
    (await slack
      .send('[ARCHI] 슬랙 연결 확인')
      .then(() => true)
      .catch((error: unknown) => {
        logger.error(`보내지 못했습니다: ${toErrorReason(error)}`)
        return false
      }))
  if (isSent) logger.log('보냈습니다')
  else process.exitCode = 1
  await app.close()
}

void test()
