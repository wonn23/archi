import type {DataSource} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

/** 통합 개발 DB에서 그대로 옮기는 스키마 */
export const LEGAL_SCHEMAS = ['ledger', 'stage', 'search', 'bulk', 'ops']

/** 개발에서 시험으로 남긴 검토 기록. 표만 만들고 행은 옮기지 않는다. */
export const REVIEW_RECORDS = [
  'ledger.review',
  'ledger.evidence',
  'ledger.finding',
  'ledger.frontier',
  'ledger.history_link',
]

/** public에서 api로 옮기는 기존 표. 운영에서 고친 값과 매일 쌓이는 개정 기록이 있어 개발처럼 뷰로 바꾸지 않는다. */
const API_TABLES = [
  'building_ordinance_clause',
  'height_regulation_snapshot',
  'legal_change',
  'legal_document',
  'legal_provision',
  'legal_sync_run',
  'open_space_rule',
  'parking_requirement_rule',
  'regulation_limit_rule',
  'setback_rule',
]

/**
 * 운영에 만들지 않는 항목. 개발의 문서 id를 가리키는데 운영의 id는 개발과 다르다.
 * ops·search 스키마와 search.titles는 복원하기 전에 prepare가 만든다.
 */
const SKIPPED = [
  / SCHEMA - (ops|search) /,
  / VIEW search titles /,
  / FK CONSTRAINT stage document document_source_fk /,
  / FK CONSTRAINT stage regulation_limit_rule regulation_source_fk /,
]

/** pg_restore -l로 뽑은 목록에서 운영에 만들 항목만 남긴다. 빼야 할 항목이 없으면 개발 DB 구조가 바뀐 것이라 멈춘다. */
export const keepToc = (toc: string) => {
  const lines = toc.split('\n')
  for (const pattern of SKIPPED)
    DatabaseConfigError.assert(
      lines.some((line) => pattern.test(line)),
      `개발 DB의 구조가 예상과 다릅니다: ${pattern.source.trim()}`,
    )
  return lines
    .filter((line) => !SKIPPED.some((pattern) => pattern.test(line)))
    .join('\n')
}

type CutoverState = '전환전' | '적재됨' | '전환됨'

export const readState = async (db: DataSource): Promise<CutoverState> => {
  const [{moved, loaded}] = await db.query(
    `SELECT to_regclass('api.legal_document') IS NOT NULL moved,
      to_regclass('search.search_doc') IS NOT NULL loaded`,
  )
  if (moved) return '전환됨'
  return loaded ? '적재됨' : '전환전'
}

/** 바꾸지 않고 권한과 현재 구조만 확인한다. DB 크기(바이트)를 돌려준다. */
export const checkTarget = async (
  db: DataSource,
  state: CutoverState,
): Promise<number> => {
  const [target] = await db.query(
    `SELECT current_setting('server_version_num')::int>=180000 version,
      (SELECT rolcreaterole OR rolsuper FROM pg_roles WHERE rolname=current_user)
        AND has_database_privilege(current_database(),'CREATE') privilege,
      EXISTS(SELECT FROM pg_available_extensions WHERE name='btree_gist')
        AND NOT EXISTS(SELECT FROM pg_extension WHERE extname='btree_gist' AND extnamespace::regnamespace::text<>'ops') extension,
      NOT EXISTS(SELECT FROM unnest($1::text[]) t(name) WHERE NOT EXISTS(
        SELECT FROM pg_tables WHERE schemaname=$2 AND tablename=t.name AND pg_has_role(current_user,tableowner,'USAGE'))) tables,
      $3 OR NOT EXISTS(SELECT FROM pg_tables WHERE schemaname=ANY($4) AND NOT (schemaname='search' AND tablename='titles')) empty,
      pg_database_size(current_database())::float8 size`,
    [
      API_TABLES,
      state === '전환됨' ? 'api' : 'public',
      state !== '전환전',
      [...LEGAL_SCHEMAS, 'api'],
    ],
  )
  const {version, privilege, extension, tables, empty, size} = target
  DatabaseConfigError.assert(version, 'PostgreSQL 18 이상이어야 합니다')
  DatabaseConfigError.assert(
    privilege,
    '접속 계정에 역할과 스키마를 만들 권한이 필요합니다',
  )
  DatabaseConfigError.assert(
    extension,
    'btree_gist 확장을 ops 스키마에 설치할 수 없습니다',
  )
  DatabaseConfigError.assert(
    tables,
    '기존 표가 빠졌거나 접속 계정이 소유하지 않았습니다. 마이그레이션을 먼저 실행하세요',
  )
  DatabaseConfigError.assert(
    empty,
    '같은 이름의 스키마에 이미 다른 표가 있습니다',
  )
  return size
}

/** 원장 계정의 비밀번호를 새로 정한다. 이전 비밀번호는 더 쓸 수 없다. */
export const setWriterPassword = async (db: DataSource, password: string) => {
  // ALTER ROLE은 바인딩을 받지 않아 형식을 확인하고 직접 넣는다
  DatabaseConfigError.assert(/^[0-9a-f]{64}$/.test(password), '비밀번호 형식')
  await db.query(`ALTER ROLE cw1_writer LOGIN PASSWORD '${password}'`)
}

export interface SourceTitles {
  columns: {name: string; type: string}[]
  rows: unknown[]
}

/** 복원 전에 필요한 역할, 확장, 문서 제목표를 만든다. 다시 실행해도 결과가 같다. */
export const prepare = (db: DataSource, titles: SourceTitles) =>
  db.transaction(async (tx) => {
    const {columns, rows} = titles
    for (const role of ['cw1_reader', 'cw1_writer']) {
      const found = await tx.query('SELECT 1 FROM pg_roles WHERE rolname=$1', [
        role,
      ])
      if (!found.length) await tx.query(`CREATE ROLE ${role} NOLOGIN`)
    }
    await tx.query('CREATE SCHEMA IF NOT EXISTS ops')
    await tx.query('CREATE SCHEMA IF NOT EXISTS search')
    await tx.query('CREATE EXTENSION IF NOT EXISTS btree_gist SCHEMA ops')
    await tx.query('DROP TABLE IF EXISTS search.titles')
    await tx.query(
      `CREATE TABLE search.titles (${columns.map(({name, type}) => `"${name}" ${type}`).join(', ')})`,
    )
    await tx.query(
      'INSERT INTO search.titles SELECT * FROM jsonb_populate_recordset(NULL::search.titles,$1::jsonb)',
      [JSON.stringify(rows)],
    )
  })

/** 기존 표를 api로, 마이그레이션 기록을 ops로 옮긴다. 행·색인·id는 그대로다. 하나라도 실패하면 모두 취소한다. */
export const moveToApi = (db: DataSource) =>
  db.transaction(async (tx) => {
    await tx.query("SET LOCAL lock_timeout='5s'")
    await tx.query('CREATE SCHEMA IF NOT EXISTS api')
    for (const table of API_TABLES)
      await tx.query(`ALTER TABLE public.${table} SET SCHEMA api`)
    await tx.query('ALTER TABLE public.migrations SET SCHEMA ops')
    await tx.query(
      'REVOKE ALL ON ops.migrations FROM PUBLIC,cw1_writer,cw1_reader',
    )
    const [{ok}] = await tx.query(
      `SELECT to_regprocedure('stage.save_links_v4()') IS NOT NULL
        AND EXISTS(SELECT FROM search.generation WHERE state='활성')
        AND NOT has_schema_privilege('cw1_writer','api','USAGE') ok`,
    )
    DatabaseConfigError.assert(ok, '옮긴 뒤의 구조와 권한이 예상과 다릅니다')
  })

/** api의 표를 모두 public으로 되돌린다. 추가한 법규 스키마와 검토 기록은 지우지 않는다. */
export const moveToPublic = (db: DataSource) =>
  db.transaction(async (tx) => {
    await tx.query("SET LOCAL lock_timeout='5s'")
    const tables: {name: string}[] = await tx.query(
      "SELECT quote_ident(tablename) AS name FROM pg_tables WHERE schemaname='api'",
    )
    for (const {name} of tables)
      await tx.query(`ALTER TABLE api.${name} SET SCHEMA public`)
    await tx.query('ALTER TABLE ops.migrations SET SCHEMA public')
    await tx.query('DROP SCHEMA api')
  })
