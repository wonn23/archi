import type {MigrationInterface, QueryRunner} from 'typeorm'

export class RetireLegacyLinks1798350000004 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`

LOCK TABLE ledger.review IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN
 IF EXISTS (SELECT FROM ledger.review WHERE engine<>'S5-A-v4' AND state<>'저장완료')
    OR to_regprocedure('stage.store_history(uuid,integer,jsonb)') IS NULL
 THEN RAISE EXCEPTION '이전 검토 기록의 재개 및 저장 경로를 확인하세요'; END IF;
END $$;
CREATE TRIGGER current_engine BEFORE INSERT OR UPDATE ON ledger.review
 FOR EACH ROW WHEN (NEW.engine<>'S5-A-v4') EXECUTE FUNCTION ledger.immutable();
CREATE TRIGGER fixed_engine BEFORE UPDATE OF engine ON ledger.review
 FOR EACH ROW WHEN (NEW.engine IS DISTINCT FROM OLD.engine) EXECUTE FUNCTION ledger.immutable();
DROP TRIGGER save_links ON ledger.review;
DROP TRIGGER save_links_v3 ON ledger.review;
DROP FUNCTION stage.save_links() RESTRICT;
DROP FUNCTION stage.save_links_v3() RESTRICT;
`)
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query(`
CREATE FUNCTION stage.save_links_v3() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE n integer;
BEGIN
 IF NEW.engine<>'S5-A-v3' THEN RETURN NEW; END IF;
 IF NEW.result#>'{supplement,freshness}' IS DISTINCT FROM NEW.input->'freshness' OR
 NEW.result#>'{supplement,links}' IS NULL THEN RAISE EXCEPTION '갱신 이력 또는 대조 자료 누락'; END IF;
 INSERT INTO ledger.history_link
 SELECT NEW.id,NEW.step,p.id,c.id,v->>'relation',v->>'reason'
 FROM jsonb_array_elements(NEW.result#>'{supplement,links}') v
 JOIN ledger.fragment p ON p.id=(v#>>'{previous,fragmentId}')::bigint AND p.digest=v#>>'{previous,contentHash}' AND p.edition_id=(v#>>'{previous,editionId}')::bigint
 JOIN ledger.fragment c ON c.id=(v#>>'{current,fragmentId}')::bigint AND c.digest=v#>>'{current,contentHash}' AND c.edition_id=(v#>>'{current,editionId}')::bigint
 WHERE p.edition_id<>c.edition_id AND p.work_id=c.work_id;
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>jsonb_array_length(NEW.result#>'{supplement,links}') THEN RAISE EXCEPTION '판본 대조 근거 불일치'; END IF;
 RETURN NEW;
END $$;


ALTER FUNCTION stage.save_links_v3() OWNER TO cw1_ddl;
CREATE FUNCTION stage.save_links() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE n integer;
BEGIN
 IF NEW.engine<>'S5-A-v2' THEN RETURN NEW; END IF;
 IF NEW.result#>'{supplement,freshness}' IS DISTINCT FROM NEW.input->'freshness' OR
 NEW.result#>'{supplement,links}' IS NULL THEN RAISE EXCEPTION '갱신 이력 또는 대조 자료 누락'; END IF;
 INSERT INTO ledger.history_link
 SELECT NEW.id,NEW.step,p.id,c.id,v->>'relation',v->>'reason'
 FROM jsonb_array_elements(NEW.result#>'{supplement,links}') v
 JOIN ledger.fragment p ON p.id=(v#>>'{previous,fragmentId}')::bigint AND p.digest=v#>>'{previous,contentHash}' AND p.edition_id=(v#>>'{previous,editionId}')::bigint
 JOIN ledger.fragment c ON c.id=(v#>>'{current,fragmentId}')::bigint AND c.digest=v#>>'{current,contentHash}' AND c.edition_id=(v#>>'{current,editionId}')::bigint
 WHERE p.edition_id<>c.edition_id AND p.work_id=c.work_id;
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>jsonb_array_length(NEW.result#>'{supplement,links}') THEN RAISE EXCEPTION '판본 대조 근거 불일치'; END IF;
 RETURN NEW;
END $$;


ALTER FUNCTION stage.save_links() OWNER TO cw1_ddl;
CREATE TRIGGER save_links AFTER UPDATE ON ledger.review FOR EACH ROW EXECUTE FUNCTION stage.save_links();
CREATE TRIGGER save_links_v3 AFTER UPDATE ON ledger.review FOR EACH ROW EXECUTE FUNCTION stage.save_links_v3();
DROP TRIGGER current_engine ON ledger.review;
DROP TRIGGER fixed_engine ON ledger.review;
`)
  }
}
