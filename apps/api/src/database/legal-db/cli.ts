/**
 * 운영 DB를 통합 개발 DB와 같은 스키마 구성(api·ledger·stage·search·bulk·ops)으로 바꾼다.
 * 운영의 기존 행은 고치거나 덮어쓰지 않는다. Docker와 통합 개발 DB 컨테이너가 있는 컴퓨터에서 실행한다.
 *
 *   legal-db:check   운영 DB를 바꾸지 않고 권한·구조·용량을 확인한다
 *   legal-db:apply   백업 → 법규 스키마 복원 → 건수 대조 → 기존 표를 api로 이동
 *   legal-db:revert  기존 표를 public으로 되돌린다. 추가한 스키마와 검토 기록은 남긴다
 *
 * 이동한 순간부터 이전 설정으로 떠 있는 api는 표를 찾지 못하므로, 운영에서는 deploy.sh의 SWITCH_LEGAL_DB=1로 실행한다.
 * LEGAL_DB_CAPACITY_MB: DB 요금제의 저장 용량. 넘치면 운영 DB가 멈출 수 있어 직접 확인해 넣게 한다.
 */
import {spawnSync} from 'node:child_process'
import {randomBytes} from 'node:crypto'
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import {homedir} from 'node:os'
import {join, resolve} from 'node:path'
import {isEqual} from 'lodash'
import type {DataSource} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'
import dataSource from '@/database/typeorm-cli.config'
import {integrated} from '@/legal/integrated/settings'
import {
  checkTarget,
  keepToc,
  LEGAL_SCHEMAS,
  moveToApi,
  moveToPublic,
  prepare,
  readState,
  REVIEW_RECORDS,
  setWriterPassword,
  type SourceTitles,
} from './cutover'

const IMAGE = 'postgres:18'
const SOURCE = 'archi-integrated-dev'
const ENV_FILE = resolve(__dirname, '..', '..', '..', '.env.production.legal')
const MB = 1024 * 1024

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
    '-XAtq',
    '-U',
    'cw1_owner',
    '-d',
    'archi_dev',
    '-v',
    'ON_ERROR_STOP=1',
    '-c',
    sql,
  ]).trim()

const target = () => {
  const {DB_HOSTNAME, DB_PORT, DB_USERNAME, DB_DATABASE} = process.env
  return [
    ['-h', DB_HOSTNAME!],
    ['-p', DB_PORT!],
    ['-U', DB_USERNAME!],
    ['-d', DB_DATABASE!],
  ].flat()
}

const run = (options: string[], command: string[], output?: string) =>
  docker(
    [
      'run',
      '--rm',
      '-e',
      'PGPASSWORD',
      '-e',
      'PGSSLMODE',
      ...options,
      IMAGE,
      ...command,
    ],
    output,
  )

const schemaList = LEGAL_SCHEMAS.map((name) => `'${name}'`).join(',')

const check = async (db: DataSource) => {
  const state = await readState(db)
  DatabaseConfigError.assert(
    state === '전환됨' || !integrated(),
    `아직 전환하지 않은 DB인데 ${ENV_FILE}이 있습니다. 파일을 지우고 다시 실행하세요`,
  )
  const size = await checkTarget(db, state)
  console.log(`현재 상태: ${state} · ${Math.round(size / MB)}MB`)
  if (state !== '전환전') return state
  const hasPending = await db.showMigrations()
  DatabaseConfigError.assert(
    !hasPending,
    '실행하지 않은 마이그레이션이 있습니다. 먼저 배포하거나 migration:run을 실행하세요',
  )
  const added = Number(
    readSource(
      `SELECT sum(pg_total_relation_size(c.oid)) FROM pg_class c WHERE relkind='r' AND relnamespace::regnamespace::text IN (${schemaList})`,
    ),
  )
  const needed = Math.ceil((size + added * 1.1) / MB)
  const capacity = Number(process.env.LEGAL_DB_CAPACITY_MB)
  console.log(`전환 뒤 예상 크기: 약 ${needed}MB`)
  DatabaseConfigError.assert(
    capacity > needed,
    `DB 요금제의 저장 용량을 확인해 LEGAL_DB_CAPACITY_MB로 넣으세요. ${needed}MB보다 커야 합니다`,
  )
  return state
}

/** 두 DB에서 같은 표의 건수를 센다 */
const countSql = (tables: string[]) =>
  `SELECT jsonb_object_agg(name,rows) counts FROM (${tables
    .map((name) => `SELECT '${name}' name,count(*) rows FROM ${name}`)
    .join(' UNION ALL ')}) t`

const load = async (db: DataSource, folder: string) => {
  const before = join(folder, 'production-before.dump')
  step(`운영 DB 백업: ${before}`)
  run([], ['pg_dump', '-Fc', ...target()], before)

  step('개발 DB의 법규 스키마 내보내기')
  const snapshot = 'legal.dump'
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
      ...LEGAL_SCHEMAS.flatMap((name) => ['-n', name]),
      // 마이그레이션 기록은 운영의 것을 옮겨 쓴다. 딸린 시퀀스까지 뺀다
      '-T',
      'ops.migrations*',
      ...REVIEW_RECORDS.map((name) => `--exclude-table-data=${name}`),
    ],
    join(folder, snapshot),
  )
  const mount = ['-v', `${folder}:/work:ro`]
  writeFileSync(
    join(folder, 'restore.list'),
    keepToc(run(mount, ['pg_restore', '-l', `/work/${snapshot}`])),
  )
  const titles: SourceTitles = JSON.parse(
    readSource(`SELECT jsonb_build_object(
      'columns',(SELECT jsonb_agg(jsonb_build_object('name',attname,'type',format_type(atttypid,atttypmod)) ORDER BY attnum)
        FROM pg_attribute WHERE attrelid='search.titles'::regclass AND attnum>0),
      'rows',(SELECT jsonb_agg(t) FROM search.titles t))`),
  )

  step('운영 DB에 법규 스키마 복원 (기존 api에는 영향이 없습니다)')
  await prepare(db, titles)
  // 한 트랜잭션이라 중간에 실패하면 복원한 것이 남지 않는다
  run(mount, [
    'pg_restore',
    '--no-owner',
    '--exit-on-error',
    '--single-transaction',
    '-L',
    '/work/restore.list',
    ...target(),
    `/work/${snapshot}`,
  ])
}

const compare = async (db: DataSource) => {
  step('개발과 운영의 건수 대조')
  const tables = readSource(
    `SELECT format('%I.%I',schemaname,tablename) FROM pg_tables WHERE schemaname IN (${schemaList}) ORDER BY 1`,
  )
    .split('\n')
    .filter(
      (name) => name !== 'ops.migrations' && !REVIEW_RECORDS.includes(name),
    )
    .concat('search.titles')
  const [{counts}] = await db.query(countSql(tables))
  DatabaseConfigError.assert(
    isEqual(counts, JSON.parse(readSource(countSql(tables)))),
    '개발과 운영의 건수가 다릅니다. 기존 표는 옮기지 않았습니다',
  )
  console.log(`표 ${tables.length}개의 건수가 같습니다`)
}

const apply = async (db: DataSource) => {
  const state = await check(db)
  if (state === '전환됨' && existsSync(ENV_FILE)) {
    console.log('이미 전환한 DB입니다. 바꾼 것이 없습니다.')
    return
  }
  if (state === '전환전') {
    const folder = join(
      homedir(),
      'Library/Application Support/ARCHI/production',
      new Date().toISOString().replaceAll(/[:.]/g, '-'),
    )
    mkdirSync(folder, {recursive: true, mode: 0o700})
    await load(db, folder)
  }
  if (state !== '전환됨') {
    await compare(db)
    await db.query('ANALYZE')
  }
  const password = randomBytes(32).toString('hex')
  await setWriterPassword(db, password)
  // 옮긴 뒤 파일 쓰기에 실패하면 api를 띄울 수 없으므로 먼저 쓴다
  writeFileSync(
    ENV_FILE,
    `LEGAL_DB=true\nLEGAL_DB_WRITER_PASSWORD=${password}\nDB_SYNC=false\n`,
    {mode: 0o600},
  )
  if (state !== '전환됨') {
    step('기존 표를 api 스키마로 이동')
    await moveToApi(db).catch((error: unknown) => {
      rmSync(ENV_FILE)
      throw error
    })
  }
  console.log(`전환했습니다. api 설정: ${ENV_FILE}`)
}

const revert = async (db: DataSource) => {
  if ((await readState(db)) === '전환됨') {
    step('기존 표를 public 스키마로 되돌리기')
    await moveToPublic(db)
  }
  rmSync(ENV_FILE, {force: true})
  console.log('되돌렸습니다. 추가한 법규 스키마와 검토 기록은 남아 있습니다.')
}

const actions: Record<string, (db: DataSource) => Promise<unknown>> = {
  check,
  apply,
  revert,
}

const main = async () => {
  const action = actions[process.argv[2]]
  DatabaseConfigError.assert(
    action,
    'check, apply, revert 중 하나를 지정하세요',
  )
  DatabaseConfigError.assert(
    process.env.NODE_ENV === 'production',
    'NODE_ENV=production으로 실행하세요',
  )
  await dataSource.initialize()
  await action(dataSource).finally(() => dataSource.destroy())
}

void main().catch((error: Error) => {
  // 접속 정보가 들어갈 수 있는 원본 예외는 이름과 메시지만 남긴다
  console.error(`\n✖ ${error.name}: ${error.message}`)
  process.exitCode = 1
})
