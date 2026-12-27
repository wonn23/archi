import type {DataSource} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

export const SCHEMAS = ['api', 'ledger', 'stage', 'search', 'bulk', 'ops']

/** 개발에서 시험으로 남긴 검토 기록. 표만 만들고 행은 옮기지 않는다. */
export const REVIEW_RECORDS = [
  'ledger.review',
  'ledger.evidence',
  'ledger.finding',
  'ledger.frontier',
  'ledger.history_link',
]

/** 시드와 함께 저장해 채운 뒤 대조하는 값 */
export interface SeedManifest {
  createdAt: string
  sizeBytes: number
  counts: Record<string, number>
}

/** 채울 DB에 넣지 않는 항목. api 스키마와 마이그레이션 기록의 권한은 개발 전용 계정에 준 것이고, 확장의 설명은 관리자만 바꿀 수 있다. */
const SKIPPED = [
  / COMMENT - EXTENSION /,
  / ACL - SCHEMA api /,
  / ACL api /,
  / DEFAULT ACL api /,
  / ACL ops SEQUENCE migrations_id_seq /,
]

/** pg_restore -l로 뽑은 목록에서 넣을 항목만 남긴다 */
export const keepToc = (toc: string) =>
  toc
    .split('\n')
    .filter((line) => !SKIPPED.some((pattern) => pattern.test(line)))
    .join('\n')

/** 있던 표와 데이터를 모두 지운다. 채우기와 한 트랜잭션에서 실행한다. */
export const CLEAR_SQL = `SET LOCAL lock_timeout='30s';
DO $$ DECLARE name text; BEGIN
  FOR name IN SELECT format('%I.%I',schemaname,tablename) FROM pg_tables WHERE schemaname='public' LOOP
    EXECUTE 'DROP TABLE IF EXISTS '||name||' CASCADE';
  END LOOP;
END $$;
${SCHEMAS.map((name) => `DROP SCHEMA IF EXISTS ${name} CASCADE;`).join('\n')}
`

/** 두 DB에서 같은 방법으로 표의 건수를 센다 */
export const countSql = (tables: string[]) =>
  `SELECT jsonb_object_agg(name,rows) counts FROM (${tables
    .map((name) => `SELECT '${name}' name,count(*) rows FROM ${name}`)
    .join(' UNION ALL ')}) t`

/** 바꾸지 않고 버전과 권한만 확인한다. DB 크기(바이트)를 돌려준다. */
export const checkTarget = async (db: DataSource): Promise<number> => {
  const [{version, privilege, extension, owned, size}] = await db.query(
    `SELECT current_setting('server_version_num')::int>=180000 version,
      (SELECT rolcreaterole OR rolsuper FROM pg_roles WHERE rolname=current_user)
        AND has_database_privilege(current_database(),'CREATE') privilege,
      EXISTS(SELECT FROM pg_available_extensions WHERE name='btree_gist') extension,
      NOT EXISTS(SELECT FROM pg_tables WHERE schemaname=ANY($1) AND NOT pg_has_role(current_user,tableowner,'USAGE')) owned,
      pg_database_size(current_database())::float8 size`,
    [[...SCHEMAS, 'public']],
  )
  DatabaseConfigError.assert(version, 'PostgreSQL 18 이상이어야 합니다')
  DatabaseConfigError.assert(
    privilege,
    '접속 계정에 역할과 스키마를 만들 권한이 필요합니다',
  )
  DatabaseConfigError.assert(extension, 'btree_gist 확장을 쓸 수 없습니다')
  DatabaseConfigError.assert(owned, '접속 계정이 소유하지 않은 표가 있습니다')
  return size
}

/** 시드의 권한이 가리키는 역할을 만든다. 이미 있으면 그대로 둔다. */
export const createRoles = async (db: DataSource) => {
  for (const role of ['cw1_reader', 'cw1_writer']) {
    const found = await db.query('SELECT 1 FROM pg_roles WHERE rolname=$1', [
      role,
    ])
    if (!found.length) await db.query(`CREATE ROLE ${role} NOLOGIN`)
  }
}

/** 검토 기록 계정의 비밀번호를 정한다 */
export const setWriterPassword = async (db: DataSource, password: string) => {
  // ALTER ROLE은 바인딩을 받지 않아 형식을 확인하고 직접 넣는다
  DatabaseConfigError.assert(
    /^[0-9a-f]{64}$/.test(password),
    'LEGAL_DB_WRITER_PASSWORD는 16진수 64자여야 합니다',
  )
  await db.query(`ALTER ROLE cw1_writer LOGIN PASSWORD '${password}'`)
}
