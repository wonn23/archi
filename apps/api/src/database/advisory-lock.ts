import {toErrorReason} from '@/common/utils/error-reason'
import {Logger} from '@nestjs/common'
import type {DataSource} from 'typeorm'

const logger = new Logger('AdvisoryLock')

/**
 * PostgreSQL 권고 잠금을 잡고 실행한다. 다른 프로세스가 잡고 있으면 실행하지 않고 null을 돌려준다.
 * 잠금은 연결에 묶여 있어 프로세스가 죽거나 연결이 끊기면 풀린다. 그래서 풀지 못해도 run의 결과를 그대로 준다.
 */
export const withAdvisoryLock = async <T>(
  dataSource: DataSource,
  key: number,
  run: () => Promise<T>,
): Promise<T | null> => {
  const runner = dataSource.createQueryRunner()
  const runLocked = async (): Promise<T | null> => {
    await runner.connect()
    const [{locked}] = (await runner.query(
      'SELECT pg_try_advisory_lock($1) AS locked',
      [key],
    )) as [{locked: boolean}]
    if (!locked) return null
    return run().finally(() =>
      runner
        .query('SELECT pg_advisory_unlock($1)', [key])
        .catch((error: unknown) =>
          logger.warn(`잠금을 풀지 못했습니다: ${toErrorReason(error)}`),
        ),
    )
  }
  return runLocked().finally(() => runner.release())
}
