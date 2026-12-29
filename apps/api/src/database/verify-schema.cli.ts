import {DatabaseConfigError} from '@/common/errors/database.error'
import db from './typeorm-cli.config'
import {verifySchema} from './verify-schema'

const run = async () => {
  DatabaseConfigError.assert(
    process.env.NODE_ENV === 'production',
    'NODE_ENV=production으로 실행하세요',
  )
  await db.initialize()
  await verifySchema(db).finally(() => db.destroy())
}

void run().catch((error: unknown) => {
  console.error(
    error instanceof DatabaseConfigError
      ? error.message
      : 'DB 확인에 실패했습니다',
  )
  process.exitCode = 1
})
