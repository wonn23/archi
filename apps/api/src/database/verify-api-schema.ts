import type {DataSource} from 'typeorm'
import {DatabaseConfigError} from '@/common/errors/database.error'

// 모든 기존 엔티티의 실제 테이블 또는 뷰를 같은 기본 연결로 확인한다.
export const verifyApiSchema = async (db: DataSource) => {
  const names = db.entityMetadatas.map(({tableName}) => tableName)
  const [guard] = await db.query<{ok: boolean}[]>(
    `SELECT current_schemas(false)=ARRAY['api']::name[]
    AND has_schema_privilege(current_user,'api','USAGE')
    AND NOT EXISTS (
      SELECT FROM unnest($1::text[]) AS t(name)
      WHERE has_table_privilege(current_user,to_regclass(format('api.%I',t.name)),'SELECT') IS NOT TRUE
    ) AS ok`,
    [names],
  )
  DatabaseConfigError.assert(
    names.length && guard?.ok,
    'api 스키마와 조회 권한을 확인하세요',
  )
}
