import type {MigrationInterface, QueryRunner} from 'typeorm'

export class RuleRevision1798350000003 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // valid_payload가 사용하는 독립 산식은 유지한다.
    await queryRunner.query('DROP FUNCTION stage.revise(bigint, text) RESTRICT')
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    // 이전 관리 함수의 원문과 소유자 전용 실행 권한을 함께 복원한다.
    await queryRunner.query(`
CREATE OR REPLACE FUNCTION stage.revise(prior bigint, why text)
 RETURNS bigint
 LANGUAGE plpgsql
AS $function$
DECLARE old_rule ledger.rule; fresh bigint; data jsonb; src stage.verified_input;
BEGIN
 SELECT * INTO STRICT old_rule FROM ledger.rule WHERE id=prior;
 PERFORM stage.lock_review('5670000',old_rule.topic_id);
 IF nullif(trim(why),'') IS NULL OR old_rule.source_table<>'regulation_limit_rule'
 THEN RAISE EXCEPTION '변경 근거와 검수 범위 미확인'; END IF;
 SELECT * INTO src FROM stage.verified_input WHERE id=old_rule.source_id AND topic_id=old_rule.topic_id;
 SELECT to_jsonb(t)-'rule_id'-'source_table' INTO data FROM stage.regulation_limit_rule t
 WHERE t.id=src.id AND t.rule_id=prior FOR UPDATE;
 IF data IS NULL OR data IS DISTINCT FROM src.data OR bulk.h(data::text)<>bulk.h(src.data::text)
 OR NOT EXISTS(SELECT FROM stage.hashes h JOIN stage.seal s ON s.rule_id=h.id AND h.digest=s.digest WHERE h.id=prior)
 THEN RAISE EXCEPTION '원행·버전과 대조되지 않은 입력'; END IF;
 INSERT INTO ledger.rule(topic_id,revision,source_table,source_id,jurisdiction,previous_id,expression,engine,audit,status)
 SELECT src.topic_id,max(revision)+1,'regulation_limit_rule',src.id,data->>'jurisdiction',prior,
 stage.limit_expression(data),'S4-A-v2',jsonb_build_object('inputHash',bulk.h(data::text),'reason',why,
 'reviewer',NULL,'reviewedAt',NULL,'tests','검수대기','generation',g.id,'catalogHash',c.digest,
 'changes',(SELECT jsonb_agg(change_key ORDER BY change_key) FROM stage.impact)),'검수대기'
 FROM ledger.rule r CROSS JOIN ledger.review_catalog c JOIN search.generation g ON g.id=c.generation AND g.state='활성'
 WHERE r.topic_id=src.topic_id AND c.catalog='N01-v1' GROUP BY g.id,c.digest RETURNING id INTO STRICT fresh;
 INSERT INTO ledger.dependency SELECT fresh,fragment_id,role,expected_digest,locator
 FROM stage.required_ground WHERE source_id=src.id;
 INSERT INTO stage.seal SELECT id,digest FROM stage.hashes WHERE id=fresh;
 UPDATE stage.regulation_limit_rule SET rule_id=fresh WHERE id=src.id AND rule_id=prior;
 RETURN fresh;
END $function$;
REVOKE ALL ON FUNCTION stage.revise(bigint,text) FROM PUBLIC;
ALTER FUNCTION stage.revise(bigint,text) OWNER TO cw1_ddl;
`)
  }
}
