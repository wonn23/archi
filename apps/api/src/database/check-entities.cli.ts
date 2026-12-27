import {DatabaseConfigError} from '@/common/errors/database.error'
import {checkEntities} from './check-entities'
import db from './typeorm-cli.config'

const run = async () => {
  const {options} = db
  DatabaseConfigError.assert(
    options.type === 'postgres' &&
      options.host === '127.0.0.1' &&
      options.port === 5434 &&
      options.database === 'archi_dev' &&
      options.username === 'archi_dev_app' &&
      !options.synchronize &&
      !options.migrationsRun &&
      !options.dropSchema,
    '로컬 개발 DB 전용 검사입니다',
  )
  db.setOptions({
    extra: {
      options: '-c default_transaction_read_only=on -c search_path=ops,stage',
    },
  })
  await db.initialize()
  const result = await checkEntities(db).finally(() => db.destroy())
  console.log('개발 DB 구조 대조 및 엔티티 조회 통과', result)
}
void run().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'DB 구조 검사 실패')
  process.exitCode = 1
})
