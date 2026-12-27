import {Injectable} from '@nestjs/common'
import {BadRequest} from 'fejl'
import {DataSource, type EntityManager} from 'typeorm'
import {limitEngine, limitExpressionV2} from './limit-expression'

// 관할명은 원행 및 규칙과 대조하고 잠금에는 원문이 속한 기관 코드를 쓴다.
const source = `
 FROM ledger.rule r
 JOIN stage.verified_input x ON x.topic_id=r.topic_id AND x.id=r.source_id
 JOIN stage.regulation_limit_rule t ON t.id=x.id AND t.rule_id=r.id
 JOIN ledger.edition e ON e.id=x.edition_id
 JOIN ledger.work w ON w.id=e.work_id
 WHERE r.id=$1 AND r.source_table='regulation_limit_rule'
 AND r.jurisdiction=t.jurisdiction AND t.jurisdiction=x.data->>'jurisdiction'
 AND w.authority=t.jurisdiction AND w.jurisdiction ~ '^[0-9]{7}$'
`

const one = async <T>(
  tx: EntityManager,
  sql: string,
  values: unknown[],
): Promise<T> => {
  const rows: T[] = await tx.query(sql, values)
  BadRequest.assert(
    rows.length === 1,
    '개정 대상과 원행·현행 버전·근거를 다시 확인하세요.',
  )
  return rows[0]
}

type Identity = {area: string; topic: string; sourceId: string}

// 관리 전용이다. 외부 요청이나 일반 조회 모듈에 연결하지 않는다.
@Injectable()
export class RuleRevisionService {
  constructor(private readonly db: DataSource) {}

  async revise(prior: string, reason: string): Promise<string> {
    BadRequest.assert(
      typeof prior === 'string' && /^[1-9]\d*$/.test(prior),
      '직전 규칙 ID를 확인하세요.',
    )
    BadRequest.assert(
      typeof reason === 'string' && reason.trim().length > 0,
      '개정 사유가 필요합니다.',
    )
    return this.db.transaction('READ COMMITTED', async (tx) => {
      const {area, topic, sourceId} = await one<Identity>(
        tx,
        `
    SELECT w.jurisdiction area,r.topic_id::text topic,x.id::text "sourceId" ${source}`,
        [prior],
      )
      await tx.query('SELECT stage.lock_review($1,$2)', [area, topic])
      const {data} = await one<{data: Record<string, unknown>}>(
        tx,
        `
    SELECT x.data ${source}
    AND w.jurisdiction=$2 AND r.topic_id=$3 AND x.id=$4
    AND stage.valid_limit(r.id)
    AND EXISTS(SELECT FROM stage.current_head h WHERE h.source_id=t.id AND h.rule_id=r.id)
    AND x.data=to_jsonb(t)-'rule_id'-'source_table'
    AND bulk.h(x.data::text)=bulk.h((to_jsonb(t)-'rule_id'-'source_table')::text)
    FOR UPDATE OF t`,
        [prior, area, topic, sourceId],
      )
      const expression = limitExpressionV2(data)
      // JSONB 숫자 60.000의 자릿수까지 보존한다. 값이 다르면 재구성하지 않는다.
      const {id} = await one<{id: string}>(
        tx,
        `
    INSERT INTO ledger.rule(topic_id,revision,source_table,source_id,jurisdiction,previous_id,expression,engine,audit,status)
    SELECT x.topic_id,(SELECT max(revision)+1 FROM ledger.rule WHERE topic_id=x.topic_id),
      'regulation_limit_rule',x.id,x.data->>'jurisdiction',$1,
      jsonb_set(jsonb_set($2::jsonb,'{input}',x.data),'{operation,threshold}',x.data->'maxPercent'),
      $3,jsonb_build_object('inputHash',bulk.h(x.data::text),'reason',$4::text,
       'reviewer',NULL,'reviewedAt',NULL,'tests','검수대기','generation',l.generation,
       'catalogHash',l.catalog_hash,'changes',l.changes),'검수대기'
    FROM stage.verified_input x CROSS JOIN stage.live_context l
    WHERE x.id=$5 AND x.topic_id=$6 AND x.data=$2::jsonb->'input'
     AND x.data->'maxPercent'=$2::jsonb#>'{operation,threshold}'
    RETURNING id::text`,
        [
          prior,
          JSON.stringify(expression),
          limitEngine,
          reason,
          sourceId,
          topic,
        ],
      )
      await tx.query(
        `
    INSERT INTO ledger.dependency(rule_id,fragment_id,role,expected_digest,locator)
    SELECT $1,fragment_id,role,expected_digest,locator
    FROM stage.required_ground WHERE source_id=$2`,
        [id, sourceId],
      )
      await one(
        tx,
        `
    INSERT INTO stage.seal(rule_id,digest)
    SELECT id,digest FROM stage.hashes WHERE id=$1 AND stage.valid_payload(id)
    RETURNING rule_id`,
        [id],
      )
      await tx.query(
        'UPDATE stage.regulation_limit_rule SET rule_id=$1 WHERE id=$2 AND rule_id=$3',
        [id, sourceId, prior],
      )
      await one(
        tx,
        `SELECT id FROM stage.limit_status WHERE id=$1 AND rule_id=$2 AND linked`,
        [sourceId, id],
      )
      return id
    })
  }
}
