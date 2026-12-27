/**
 * 개발 DB를 시드 파일로 저장하고, 운영 DB를 비운 뒤 그 파일로 채운다. Docker가 있는 컴퓨터에서 실행한다.
 *
 *   db:seed:dump   개발 DB(archi-integrated-dev)를 시드 파일로 저장한다
 *   db:seed:check  운영 DB를 바꾸지 않고 버전·권한·용량을 확인한다
 *   db:seed:load   운영 DB를 백업하고 모든 데이터를 지운 뒤 시드로 채운다
 *
 * 채우는 동안 운영 api의 조회가 실패하므로 운영에서는 deploy.sh의 REPLACE_DB=1로 실행한다.
 * DB_CAPACITY_MB: DB 요금제의 저장 용량. 넘치면 운영 DB가 멈출 수 있어 직접 확인해 넣게 한다.
 */
import {spawnSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {
  appendFileSync,
  closeSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {isEqual} from 'lodash'
import {envFilePath} from '@/common/env-files'
import {DatabaseConfigError} from '@/common/errors/database.error'
import dataSource from '@/database/typeorm-cli.config'
import {verifyApiSchema} from '@/database/verify-api-schema'
import {
  checkTarget,
  CLEAR_SQL,
  countSql,
  createRoles,
  keepToc,
  REVIEW_RECORDS,
  SCHEMAS,
  type SeedManifest,
  setWriterPassword,
} from './restore'

const IMAGE = 'postgres:18'
const SOURCE = 'archi-integrated-dev'
const MB = 1024 * 1024
/** 시드는 GitHub의 파일 크기 제한(100MB)을 넘어 저장소 밖에 둔다 */
const HOME = join(homedir(), 'Library/Application Support/ARCHI')
const SEED = join(HOME, 'seed')
const DUMP = 'archi.dump'
const MANIFEST = 'archi.json'

const step = (text: string) => console.log(`\n▶ ${text}`)

/** 비밀번호는 명령줄이 아니라 환경 변수로만 넘긴다. output을 주면 결과를 그 파일에 쓴다. */
const docker = (args: string[], output?: string) => {
  const fd = output ? openSync(output, 'wx', 0o600) : 'pipe'
  const {status, stdout} = spawnSync('docker', args, {
    env: {
      ...process.env,
      PGPASSWORD: process.env.DB_PASSWORD,
      PGSSLMODE: 'require',
    },
    stdio: ['ignore', fd, 'inherit'],
    maxBuffer: 256 * MB,
  })
  if (typeof fd === 'number') closeSync(fd)
  DatabaseConfigError.assert(
    status === 0,
    `docker ${args[0]} 실행에 실패했습니다. 위 오류를 확인하세요`,
  )
  return stdout?.toString() ?? ''
}

const readSource = (sql: string) =>
  docker([
    'exec',
    '-e',
    'PGOPTIONS=-c default_transaction_read_only=on',
    SOURCE,
    'psql',
    '-U',
    'cw1_owner',
    '-d',
    'archi_dev',
    '-At',
    '-v',
    'ON_ERROR_STOP=1',
    '-c',
    sql,
  ]).trim()

/** 운영 DB에 붙는 명령을 일회용 컨테이너에서 실행한다. 접속 정보는 psql·pg_dump가 읽는 환경 변수로 넘긴다. */
const run = (options: string[], command: string[], output?: string) => {
  const {DB_HOSTNAME, DB_PORT, DB_USERNAME, DB_DATABASE} = process.env
  const target = {
    PGHOST: DB_HOSTNAME,
    PGPORT: DB_PORT,
    PGUSER: DB_USERNAME,
    PGDATABASE: DB_DATABASE,
  }
  return docker(
    [
      'run',
      '--rm',
      ...['PGPASSWORD', 'PGSSLMODE'].flatMap((name) => ['-e', name]),
      ...Object.entries(target).flatMap(([name, value]) => [
        '-e',
        `${name}=${value}`,
      ]),
      ...options,
      IMAGE,
      ...command,
    ],
    output,
  )
}

const dump = async () => {
  mkdirSync(SEED, {recursive: true, mode: 0o700})
  const work = mkdtempSync(join(SEED, 'work-'))
  step('개발 DB를 시드 파일로 저장')
  docker(
    [
      'exec',
      SOURCE,
      'pg_dump',
      '-Fc',
      '-U',
      'cw1_owner',
      '-d',
      'archi_dev',
      ...REVIEW_RECORDS.map((name) => `--exclude-table-data=${name}`),
    ],
    join(work, DUMP),
  )
  const tables = readSource(
    `SELECT format('%I.%I',schemaname,tablename) FROM pg_tables
      WHERE schemaname IN (${SCHEMAS.map((name) => `'${name}'`).join(',')}) ORDER BY 1`,
  )
    .split('\n')
    .filter((name) => !REVIEW_RECORDS.includes(name))
  const manifest: SeedManifest = {
    createdAt: new Date().toISOString(),
    sizeBytes: Number(
      readSource('SELECT pg_database_size(current_database())'),
    ),
    counts: JSON.parse(readSource(countSql(tables))),
  }
  writeFileSync(join(work, MANIFEST), JSON.stringify(manifest, null, 2), {
    mode: 0o600,
  })
  // 저장이 끝난 뒤에만 이전 시드를 바꾼다
  for (const name of [DUMP, MANIFEST])
    renameSync(join(work, name), join(SEED, name))
  rmSync(work, {recursive: true})
  console.log(`표 ${tables.length}개를 저장했습니다: ${join(SEED, DUMP)}`)
}

const readManifest = (): SeedManifest => {
  DatabaseConfigError.assert(
    [DUMP, MANIFEST].every((name) => existsSync(join(SEED, name))),
    '시드 파일이 없습니다. 먼저 db:seed:dump를 실행하세요',
  )
  return JSON.parse(readFileSync(join(SEED, MANIFEST), 'utf8'))
}

const check = async () => {
  const {createdAt, sizeBytes} = readManifest()
  const size = await checkTarget(dataSource)
  // 비우기와 채우기가 한 트랜잭션이라 끝날 때까지 이전 데이터의 자리도 필요하다
  const needed = Math.ceil((size + sizeBytes) / MB)
  const capacity = Number(process.env.DB_CAPACITY_MB)
  console.log(
    `시드: ${createdAt} · ${Math.round(sizeBytes / MB)}MB\n운영 DB: ${Math.round(size / MB)}MB · 채우는 동안 최대 약 ${needed}MB`,
  )
  DatabaseConfigError.assert(
    capacity > needed,
    `DB 요금제의 저장 용량을 확인해 DB_CAPACITY_MB로 넣으세요. ${needed}MB보다 커야 합니다`,
  )
}

const load = async () => {
  const {counts} = readManifest()
  await check()
  const folder = join(
    HOME,
    'production',
    new Date().toISOString().replaceAll(/[:.]/g, '-'),
  )
  mkdirSync(folder, {recursive: true, mode: 0o700})
  const before = join(folder, 'production-before.dump')
  step(`운영 DB 백업: ${before}`)
  run([], ['pg_dump', '-Fc'], before)

  step('운영 DB를 비우고 시드로 채우기')
  await createRoles(dataSource)
  const mount = ['-v', `${SEED}:/seed:ro`, '-v', `${folder}:/work:ro`]
  writeFileSync(
    join(folder, 'restore.list'),
    keepToc(run(mount, ['pg_restore', '-l', `/seed/${DUMP}`])),
  )
  writeFileSync(join(folder, 'clear.sql'), CLEAR_SQL)
  // 시드를 SQL로 다 푼 뒤에 실행한다. 한 트랜잭션이라 실패하면 이전 데이터가 그대로 남는다
  run(mount, [
    'sh',
    '-ec',
    `pg_restore --no-owner -L /work/restore.list -f /tmp/seed.sql /seed/${DUMP}
     psql -X -q -o /dev/null -v ON_ERROR_STOP=1 --single-transaction -f /work/clear.sql -f /tmp/seed.sql`,
  ])
  await dataSource.query('ANALYZE')

  step('시드와 건수 대조')
  const [{counts: loaded}] = await dataSource.query(
    countSql(Object.keys(counts)),
  )
  DatabaseConfigError.assert(
    isEqual(loaded, counts),
    '시드와 운영의 건수가 다릅니다',
  )
  console.log(`표 ${Object.keys(counts).length}개의 건수가 같습니다`)

  const {LEGAL_DB_WRITER_PASSWORD: saved} = process.env
  const password = saved ?? randomBytes(32).toString('hex')
  if (!saved)
    appendFileSync(
      envFilePath(),
      `\n\n# 검토 기록 저장 계정\nLEGAL_DB_WRITER_PASSWORD=${password}\n`,
    )
  await setWriterPassword(dataSource, password)
  console.log('운영 DB를 시드로 채웠습니다.')
}

/** 새 코드를 띄울 수 있는 DB인지 서버에서 확인한다 */
const ready = async () => {
  DatabaseConfigError.assert(
    process.env.LEGAL_DB_WRITER_PASSWORD,
    '서버의 .env.production에 LEGAL_DB_WRITER_PASSWORD가 없습니다',
  )
  await verifyApiSchema(dataSource)
}

const actions: Record<string, () => Promise<unknown>> = {check, load, ready}

const main = async () => {
  const name = process.argv[2]
  if (name === 'dump') return dump()
  const action = actions[name]
  DatabaseConfigError.assert(
    action,
    'dump, check, load, ready 중 하나를 지정하세요',
  )
  DatabaseConfigError.assert(
    process.env.NODE_ENV === 'production',
    'NODE_ENV=production으로 실행하세요',
  )
  await dataSource.initialize()
  await action().finally(() => dataSource.destroy())
}

void main().catch((error: Error) => {
  // 접속 정보가 들어갈 수 있는 원본 예외는 이름과 메시지만 남긴다
  console.error(`\n✖ ${error.name}: ${error.message}`)
  process.exitCode = 1
})
