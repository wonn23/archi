import type {MigrationInterface, QueryRunner} from 'typeorm'

export class ArchiveSampleBatch1798350000005 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`

LOCK TABLE ops.batch,ops.id_map IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS(SELECT FROM ops.batch WHERE status='시작') THEN RAISE EXCEPTION '진행 중인 표본 작업이 있습니다'; END IF;
END $$;
CREATE TRIGGER archive BEFORE INSERT OR UPDATE OR DELETE ON ops.batch FOR EACH STATEMENT EXECUTE FUNCTION ledger.immutable();
CREATE TRIGGER archive BEFORE INSERT ON ops.id_map FOR EACH STATEMENT EXECUTE FUNCTION ledger.immutable();
REVOKE INSERT,UPDATE,DELETE ON ops.batch,ops.id_map FROM archi_dev_app;
REVOKE INSERT(sample,parser,status),UPDATE(finished,status,reason,evidence) ON ops.batch FROM cw1_writer;
REVOKE INSERT(batch_id,legacy_table,legacy_id,locator,parser,source_digest,status,reason,edition_id,fragment_id) ON ops.id_map FROM cw1_writer;
DO $$ BEGIN
 IF EXISTS (SELECT FROM pg_roles r CROSS JOIN (VALUES ('ops.batch'),('ops.id_map')) t(tab)
  WHERE rolname IN ('archi_dev_app','cw1_writer','cw1_reader')
  AND (has_any_column_privilege(rolname,tab,'INSERT,UPDATE') OR has_table_privilege(rolname,tab,'DELETE,TRUNCATE')))
 THEN RAISE EXCEPTION '표본 쓰기 권한이 남아 있습니다'; END IF;
END $$;
DROP TRIGGER seal_batch ON ops.batch;
DROP TRIGGER finish_map ON ops.id_map;
DROP TRIGGER open_map ON ops.id_map;
DROP FUNCTION ops.check_map_end() RESTRICT;
DROP FUNCTION ops.guard_batch() RESTRICT;
DROP FUNCTION ops.guard_map() RESTRICT;
DROP FUNCTION ops.validate_batch(b ops.batch) RESTRICT;
`)
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query(`
CREATE FUNCTION ops.validate_batch(b ops.batch) RETURNS void
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $_$
 DECLARE n int; ok boolean; expected jsonb;
 BEGIN
   SELECT count(*), bool_and(m.parser=b.parser AND
     CASE WHEN b.status='격리' THEN m.status='격리' AND m.reason=b.reason
          ELSE m.status='대응' AND m.reason IS NULL END),
     jsonb_agg(jsonb_build_object('table',m.legacy_table,'legacy',m.legacy_id::text,
       'locator',m.locator,'digest',m.source_digest,'edition',m.edition_id::text,
       'fragment',m.fragment_id::text) ORDER BY m.id)
     INTO n,ok,expected FROM ops.id_map m WHERE m.batch_id=b.id;

   IF NOT (
     (n=0 OR ok IS TRUE) AND
     CASE b.status
       WHEN '완료' THEN n=5 AND b.evidence->'mapped'=expected
       WHEN '재사용' THEN n=0 AND EXISTS(
         SELECT 1 FROM ops.batch prior WHERE prior.sample=b.sample AND prior.parser=b.parser
           AND prior.status='완료' AND prior.evidence=b.evidence)
       WHEN '격리' THEN n=1 AND b.evidence->'mapped'='[]'::jsonb
       ELSE n=0
     END AND
     (b.status NOT IN ('완료','재사용','격리') OR (
       b.evidence->>'approval'='미승인' AND b.evidence->>'comparison'='보류'
       AND b.evidence->>'digest' ~ '^[0-9a-f]{64}$'))
   ) IS TRUE THEN
     RAISE EXCEPTION '배치 %의 대응과 감사 증거가 일치하지 않습니다',b.id USING ERRCODE='23514';
   END IF;
 END $_$;


ALTER FUNCTION ops.validate_batch(b ops.batch) OWNER TO cw1_ddl;
CREATE FUNCTION ops.guard_map() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $$
 BEGIN
   PERFORM 1 FROM ops.batch WHERE id=NEW.batch_id AND parser=NEW.parser AND status='시작' FOR UPDATE;
   IF NOT FOUND THEN
     RAISE EXCEPTION '대응은 진행 중인 같은 파서의 배치에만 추가할 수 있습니다' USING ERRCODE='23514';
   END IF;
   RETURN NULL;
 END $$;


ALTER FUNCTION ops.guard_map() OWNER TO cw1_ddl;
CREATE FUNCTION ops.guard_batch() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $$
 BEGIN
   IF TG_OP='INSERT' THEN
     IF NEW.status='시작' THEN RETURN NEW; END IF;
   ELSIF TG_OP='UPDATE' THEN
     IF OLD.status='시작' AND NEW.status IN ('완료','재사용','격리','중단','실패')
       AND ROW(NEW.id,NEW.sample,NEW.parser,NEW.started)
           IS NOT DISTINCT FROM ROW(OLD.id,OLD.sample,OLD.parser,OLD.started)
       AND NEW.finished BETWEEN OLD.started AND clock_timestamp() THEN
       NEW.finished := clock_timestamp();
       PERFORM ops.validate_batch(NEW);
       RETURN NEW;
     END IF;
   END IF;
   RAISE EXCEPTION '배치는 시작 행 생성 후 한 번만 종료할 수 있습니다' USING ERRCODE='23514';
 END $$;


ALTER FUNCTION ops.guard_batch() OWNER TO cw1_ddl;
CREATE FUNCTION ops.check_map_end() RETURNS trigger
    LANGUAGE plpgsql
    SET search_path TO 'pg_catalog', 'pg_temp'
    AS $$
 BEGIN
   IF NOT EXISTS(SELECT 1 FROM ops.batch WHERE id=NEW.batch_id AND status IN ('완료','격리')) THEN
     RAISE EXCEPTION '대응과 배치를 함께 확정해야 합니다' USING ERRCODE='23514';
   END IF;
   RETURN NULL;
 END $$;


ALTER FUNCTION ops.check_map_end() OWNER TO cw1_ddl;
CREATE TRIGGER seal_batch BEFORE INSERT OR DELETE OR UPDATE ON ops.batch FOR EACH ROW EXECUTE FUNCTION ops.guard_batch();
CREATE CONSTRAINT TRIGGER finish_map AFTER INSERT ON ops.id_map DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION ops.check_map_end();
CREATE TRIGGER open_map AFTER INSERT ON ops.id_map FOR EACH ROW EXECUTE FUNCTION ops.guard_map();
DROP TRIGGER archive ON ops.id_map;
DROP TRIGGER archive ON ops.batch;
GRANT INSERT,UPDATE,DELETE ON ops.batch,ops.id_map TO archi_dev_app;
GRANT INSERT(sample,parser,status),UPDATE(finished,status,reason,evidence) ON ops.batch TO cw1_writer;
GRANT INSERT(batch_id,legacy_table,legacy_id,locator,parser,source_digest,status,reason,edition_id,fragment_id) ON ops.id_map TO cw1_writer;
`)
  }
}
