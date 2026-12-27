import type {INestApplicationContext, ModuleMetadata} from '@nestjs/common'
import {ConfigModule} from '@nestjs/config'
import {NestFactory} from '@nestjs/core'
import {envFilePaths} from '@/common/env-files'

class CommandModule {}

/**
 * package.json의 명령으로 실행하는 스크립트를 띄운다. 서버처럼 .env.<NODE_ENV>를 읽고, 끝나거나 실패하면 연결을 닫는다.
 * 실패를 잡지 않으므로 처리하지 않은 오류가 나면 종료 코드가 0이 아니다.
 */
export const runCommand = async (
  imports: NonNullable<ModuleMetadata['imports']>,
  run: (app: INestApplicationContext) => Promise<void>,
): Promise<void> => {
  const app = await NestFactory.createApplicationContext({
    module: CommandModule,
    imports: [
      ConfigModule.forRoot({
        isGlobal: true,
        envFilePath: envFilePaths(),
      }),
      ...imports,
    ],
  })
  await run(app).finally(() => app.close())
}
