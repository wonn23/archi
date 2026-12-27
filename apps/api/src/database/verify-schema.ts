import type {DataSource} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

/** 모든 엔티티의 표를 기본 연결로 읽을 수 있는지 확인한다. */
export const verifySchema = async (db: DataSource) => {
  const names = db.entityMetadatas.map(
    ({schema, tableName}) => `${schema}.${tableName}`,
  )
  const [guard] = await db.query<{ok: boolean}[]>(
    `SELECT current_schemas(false)=ARRAY['ops','stage']::name[]
    AND NOT EXISTS (
      SELECT FROM unnest($1::text[]) AS t(name)
      WHERE has_table_privilege(current_user,to_regclass(t.name),'SELECT') IS NOT TRUE
    ) AS ok`,
    [names],
  )
  DatabaseConfigError.assert(
    names.length && guard?.ok,
    '기본 검색 경로(ops·stage)와 각 스키마의 엔티티 조회 권한을 확인하세요',
  )
}
