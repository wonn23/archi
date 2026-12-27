import type {MigrationInterface, QueryRunner} from 'typeorm'

// 기존 정의를 보존해 역방향 적용 때 원래 검증과 권한을 복구한다.
const original = `
CREATE OR REPLACE FUNCTION search.guard() RETURNS trigger LANGUAGE plpgsql AS $body$
BEGIN
 IF (NEW.id,NEW.known_at,NEW.analyzer,NEW.ranker,NEW.catalog,NEW.manifest)
   IS DISTINCT FROM (OLD.id,OLD.known_at,OLD.analyzer,OLD.ranker,OLD.catalog,OLD.manifest)
 THEN RAISE EXCEPTION '고정 세대 변경 불가'; END IF;
 IF OLD.state='구축' AND NEW.state='검증' THEN
  IF (SELECT count(*) FROM search.search_doc WHERE generation_id=OLD.id)<>471394 OR
    (SELECT jsonb_agg(t ORDER BY doc) FROM search.titles t) IS DISTINCT FROM OLD.manifest->'titles'
    OR EXISTS(SELECT FROM search.projection p FULL JOIN
       (SELECT * FROM search.search_doc WHERE generation_id=OLD.id) s USING(fragment_id)
       WHERE (p.edition_id,p.work_id,p.path,p.title,p.article,p.branch_no,p.compact,p.tags) IS DISTINCT FROM
             (s.edition_id,s.work_id,s.path,s.title,s.article,s.branch_no,s.compact,s.tags))
    THEN RAISE EXCEPTION '원장과 검색 세대 불일치'; END IF;
 ELSIF OLD.state IN ('검증','보존') AND NEW.state='활성' THEN NEW.published:=clock_timestamp();
 ELSIF OLD.state='활성' AND NEW.state='보존' THEN NULL;
 ELSIF OLD.state='보존' AND NEW.state='만료' THEN NULL;
 ELSE RAISE EXCEPTION '허용하지 않은 세대 전이'; END IF;
 RETURN NEW;
END $body$;
CREATE OR REPLACE FUNCTION stage.check_seal() RETURNS trigger LANGUAGE plpgsql AS $body$
DECLARE r ledger.rule;
BEGIN
 SELECT * INTO STRICT r FROM ledger.rule WHERE id=NEW.rule_id;
 PERFORM stage.lock_review('5670000',r.topic_id);
 IF NOT stage.valid_payload(r.id) OR NOT EXISTS(SELECT FROM stage.hashes WHERE id=r.id AND digest=NEW.digest)
 THEN RAISE EXCEPTION '산식·조건·근거·동결 지문 불일치'; END IF;
 IF NOT EXISTS(SELECT FROM stage.live_context c
 WHERE stage.matches_audit(r.audit,c.generation,c.catalog_hash,c.changes))
 THEN RAISE EXCEPTION '동결 시점의 세대·카탈로그·변경 키 불일치'; END IF;
 IF NOT EXISTS(SELECT FROM stage.regulation_limit_rule t JOIN stage.current_head a ON a.source_id=t.id AND a.rule_id=t.rule_id
 JOIN ledger.rule p ON p.id=a.rule_id AND p.id=r.previous_id
 WHERE t.id=r.source_id AND (p.source_table,p.source_id,p.topic_id,p.jurisdiction)=(r.source_table,r.source_id,r.topic_id,r.jurisdiction)
 AND p.revision<r.revision AND stage.valid_limit(p.id)
 AND (to_jsonb(t)-'source_table'-'rule_id')=r.expression->'input' FOR UPDATE OF t)
 THEN RAISE EXCEPTION '동일 원천 직전 현행 키 불일치'; END IF;
 RETURN NEW;
END $body$;
CREATE OR REPLACE FUNCTION stage.activate_context() RETURNS trigger LANGUAGE plpgsql AS $body$
BEGIN
 -- 미동결 포인터는 조회·재검수 모두 실패하도록 두고 전환 이력을 만들지 않는다.
 IF NEW.rule_id IS NOT DISTINCT FROM OLD.rule_id OR NOT EXISTS(SELECT FROM stage.frozen_context WHERE rule_id=NEW.rule_id)
 OR EXISTS(SELECT FROM stage.activation WHERE rule_id=NEW.rule_id) THEN RETURN NEW; END IF;
 PERFORM stage.lock_review('5670000',(SELECT topic_id FROM ledger.rule WHERE id=NEW.rule_id));
 INSERT INTO stage.activation
 SELECT c.rule_id,c.previous_id,c.source_id FROM stage.frozen_context c
 JOIN stage.current_head a ON a.rule_id=c.previous_id AND a.source_id=c.source_id
 JOIN stage.live_context l ON (l.generation,l.catalog_hash,l.changes)=(c.generation,c.catalog_hash,c.changes)
 WHERE c.rule_id=NEW.rule_id AND c.previous_id=OLD.rule_id AND c.source_id=NEW.id AND stage.valid_limit(NEW.rule_id);
 IF NOT FOUND THEN RAISE EXCEPTION '현행 전환 시점 불일치'; END IF;
 RETURN NEW;
END $body$;
`
// 한 SQL 문 안에서 같은 스냅숏의 키와 전체 필드를 대조한다.
// tokens는 compact에서 생성되므로 직접 삽입하거나 비교할 필요가 없다.
const lockSource = `FROM ledger.rule rule_row
  JOIN stage.verified_input x ON x.id=rule_row.source_id AND x.topic_id=rule_row.topic_id
  JOIN ledger.edition e ON e.id=x.edition_id
  JOIN ledger.work w ON w.id=e.work_id
  WHERE rule_row.jurisdiction=w.authority AND rule_row.jurisdiction=x.data->>'jurisdiction'
    AND w.jurisdiction ~ '^[0-9]{7}$'`

const revised = original
  .replace(
    '(SELECT count(*) FROM search.search_doc WHERE generation_id=OLD.id)<>471394',
    'NOT EXISTS (SELECT FROM search.search_doc WHERE generation_id=OLD.id)',
  )
  .replace(
    'WHERE (p.edition_id',
    'WHERE p.fragment_id IS NULL OR s.fragment_id IS NULL OR (p.edition_id',
  )
  .replace(
    "PERFORM stage.lock_review('5670000',r.topic_id);",
    () => `PERFORM stage.lock_review(w.jurisdiction,rule_row.topic_id) ${lockSource} AND rule_row.id=r.id;
  IF NOT FOUND THEN RAISE EXCEPTION '동결 원천 관할 불일치'; END IF;`,
  )
  .replace(
    "PERFORM stage.lock_review('5670000',(SELECT topic_id FROM ledger.rule WHERE id=NEW.rule_id));",
    () => `PERFORM stage.lock_review(w.jurisdiction,rule_row.topic_id) ${lockSource} AND rule_row.id=NEW.rule_id;
      IF NOT FOUND THEN RAISE EXCEPTION '전환 원천 관할 불일치'; END IF;`,
  )

// ops는 알림 시각을 갱신하지만 원장의 개정은 누적한다.
// 원문을 확정할 수 없을 때는 조문을 추정하지 않고 별도 보류 키만 남긴다.
const bridge = `
CREATE FUNCTION stage.forward_change() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, pg_temp AS $body$
DECLARE
  a ledger.edition;
  b ledger.edition;
  k text;
BEGIN
  IF TG_RELID <> 'ops.legal_change'::regclass THEN
    RAISE EXCEPTION '개정 이력 테이블을 확인하세요';
  END IF;
  IF TG_OP='UPDATE' AND
    (NEW."previousDocumentId",NEW."documentId",NEW."effectiveDate",NEW.changes)
    IS NOT DISTINCT FROM
    (OLD."previousDocumentId",OLD."documentId",OLD."effectiveDate",OLD.changes)
  THEN RETURN NEW; END IF;
  PERFORM stage.lock_review('전체',NULL);
  SELECT e.* INTO a FROM stage.document d JOIN ledger.edition e ON e.id=d.edition
    JOIN ledger.work w ON w.id=e.work_id
    JOIN ops.legal_document o ON o.id=d.id AND w.source_key=o."sourceId"
    WHERE d.id=NEW."previousDocumentId" AND d.serial=o."serialNo" AND e.serial=d.serial
      AND o."effectiveDate"=e.effective AND d.name=o.name;
  SELECT e.* INTO b FROM stage.document d JOIN ledger.edition e ON e.id=d.edition
    JOIN ledger.work w ON w.id=e.work_id
    JOIN ops.legal_document o ON o.id=d.id AND w.source_key=o."sourceId"
    WHERE d.id=NEW."documentId" AND d.serial=o."serialNo" AND e.serial=d.serial
      AND o."effectiveDate"=e.effective AND d.name=o.name;
  IF a.work_id=b.work_id AND a.id<>b.id AND a.effective<=b.effective
    AND b.effective=NEW."effectiveDate" THEN
    k := bulk.h(jsonb_build_array(b.work_id,a.serial,a.digest,b.serial,b.digest,b.effective)::text);
    INSERT INTO stage.legal_change("previousDocumentId","documentId","effectiveDate",changes,
        "detectedAt","notifiedAt","effectiveNotifiedAt")
      VALUES(NEW."previousDocumentId",NEW."documentId",NEW."effectiveDate",NEW.changes,
        NEW."detectedAt",NEW."notifiedAt",NEW."effectiveNotifiedAt")
      ON CONFLICT(change_key) DO NOTHING;
    IF EXISTS (SELECT FROM stage.legal_change c JOIN stage.impact i USING(change_key)
       JOIN ledger.hold h ON h.id=i.hold_id AND h.change_key=c.change_key
       JOIN stage.notice n ON n.change_key=c.change_key
       WHERE c.change_key=k AND c.previous_edition=a.id AND c.edition=b.id AND c.changes=NEW.changes)
    THEN RETURN NEW; END IF;
  END IF;
  k := bulk.h(jsonb_build_array('미확정',NEW."previousDocumentId",NEW."documentId",
              NEW."effectiveDate",NEW.changes)::text);
  IF NOT EXISTS(SELECT FROM ledger.hold WHERE change_key=k AND cleared IS NULL) THEN
    INSERT INTO ledger.hold(change_key,scope,epoch,opened,reason)
    SELECT k,'전체',coalesce(max(epoch),0)+1,clock_timestamp(),
      format('개정 판본·변경 내역 대조 필요 (%s → %s, %s)',NEW."previousDocumentId",NEW."documentId",NEW."effectiveDate")
    FROM ledger.hold WHERE scope='전체';
  END IF;
  RETURN NEW;
END $body$;
ALTER FUNCTION stage.forward_change() OWNER TO cw1_ddl;
REVOKE ALL ON FUNCTION stage.forward_change() FROM PUBLIC;
CREATE TRIGGER forward_change AFTER INSERT OR UPDATE OF "previousDocumentId","documentId","effectiveDate",changes
  ON ops.legal_change FOR EACH ROW EXECUTE FUNCTION stage.forward_change();
`

export class ChangeAndSearch1798350000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(revised)
    await queryRunner.query(bridge)
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query(`
      DROP TRIGGER forward_change ON ops.legal_change;
      DROP FUNCTION stage.forward_change() RESTRICT;
    `)
    await queryRunner.query(original)
  }
}
