-- 폐기 가능한 개발 복원본 전용이다. 롤백 후에도 시퀀스는 진행된다.
-- psql -X -v ON_ERROR_STOP=1 로 실행한다.
BEGIN;
DO $$ DECLARE item text; blocked int:=0; BEGIN
 IF current_database() NOT IN ('archi_p05_check','archi_p05_qa') THEN RAISE EXCEPTION '격리 전용'; END IF;
 FOREACH item IN ARRAY ARRAY['INSERT INTO ops.batch DEFAULT VALUES','INSERT INTO ops.id_map DEFAULT VALUES',
 'DELETE FROM ops.batch','UPDATE ops.batch SET sample=sample','UPDATE ops.id_map SET parser=parser','DELETE FROM ops.id_map',
 'TRUNCATE ops.id_map,ops.batch','UPDATE ledger.review SET engine=''S5-A-v3''',
 'UPDATE ledger.review SET engine=''S5-A-v2'''] LOOP
 BEGIN EXECUTE item; RAISE EXCEPTION '미차단 %',item; EXCEPTION WHEN check_violation THEN
 IF SQLERRM <> '원본과 판본은 새 행으로만 기록합니다' THEN RAISE; END IF;
 blocked:=blocked+1;
 END;
 END LOOP;
 RAISE NOTICE '보존 차단 %건',blocked;
 IF (SELECT count(*) FROM ops.batch)<>18 OR (SELECT count(*) FROM ops.id_map)<>20 THEN RAISE EXCEPTION '기록 누락'; END IF;
END $$;
ROLLBACK;
BEGIN;
DO $$ BEGIN IF current_database() NOT IN ('archi_p05_check','archi_p05_qa') THEN RAISE EXCEPTION '격리 DB 전용'; END IF; END $$;
SET LOCAL ROLE archi_dev_app;
DO $$
DECLARE pair record; n int; m int;
BEGIN
  SELECT a.id old_id,b.id new_id,f.effective INTO STRICT pair
  FROM stage.document a JOIN ledger.edition e ON e.id=a.edition
  JOIN ledger.edition f ON e.work_id=f.work_id AND e.id<>f.id AND e.effective<=f.effective
  JOIN stage.document b ON b.edition=f.id
  WHERE NOT EXISTS(SELECT FROM ops.legal_change WHERE "documentId"=b.id) LIMIT 1;
  SELECT count(*) INTO n FROM ledger.hold;
  INSERT INTO ops.legal_change("previousDocumentId","documentId","effectiveDate",changes)
  VALUES(pair.old_id,pair.new_id,pair.effective,'[]');
  IF NOT EXISTS(SELECT FROM stage.compatible_change c JOIN stage.notice USING(change_key)
   WHERE "documentId"=pair.new_id AND "previousDocumentId"=pair.old_id AND state='차단') THEN RAISE EXCEPTION '개정 미전달'; END IF;
  UPDATE ops.legal_change SET "notifiedAt"=now() WHERE "documentId"=pair.new_id;
  UPDATE ops.legal_change SET "effectiveDate"=pair.effective+1 WHERE "documentId"=pair.new_id;
  UPDATE ops.legal_change SET "effectiveDate"=pair.effective WHERE "documentId"=pair.new_id;
  SELECT count(*) INTO m FROM ledger.hold;
  IF m<>n+2 OR NOT EXISTS(SELECT FROM ledger.hold WHERE reason LIKE '개정 판본·변경 내역 대조 필요%') THEN RAISE EXCEPTION '보류 누락/중복'; END IF;
END $$;
SELECT '개정·알림·미확정·재전달 통과';
RESET ROLE;
ALTER VIEW search.projection RENAME TO original_projection;
CREATE VIEW search.projection AS SELECT * FROM search.original_projection ORDER BY fragment_id LIMIT 3;
DO $$
DECLARE g bigint; test text; n int;
BEGIN
 FOREACH test IN ARRAY ARRAY['공백','누락','변조','정상','증가','감소'] LOOP
   IF test IN ('증가','감소') THEN
     n:=CASE WHEN test='증가' THEN 4 ELSE 2 END;
     EXECUTE format('CREATE OR REPLACE VIEW search.projection AS SELECT * FROM search.original_projection ORDER BY fragment_id LIMIT %s',n);
   END IF;
   INSERT INTO search.generation(analyzer,ranker,catalog,manifest)
    SELECT analyzer,ranker,catalog,manifest FROM search.generation WHERE state='활성' RETURNING id INTO g;
   INSERT INTO search.search_doc(generation_id,fragment_id,work_id,edition_id,article,branch_no,path,title,compact,tags)
    SELECT g,fragment_id,work_id,edition_id,article,branch_no,path,title,compact||CASE WHEN test='변조' THEN 'X' ELSE '' END,tags
    FROM search.projection LIMIT CASE WHEN test='공백' THEN 0 WHEN test='누락' THEN 2 ELSE 10 END;
   BEGIN
    UPDATE search.generation SET state='검증' WHERE id=g;
    IF test IN ('공백','누락','변조') THEN RAISE EXCEPTION '검색 오류 미차단'; END IF;
   EXCEPTION WHEN raise_exception THEN
    IF SQLERRM<>'원장과 검색 세대 불일치' OR test IN ('정상','증가','감소') THEN RAISE; END IF;
   END;
 END LOOP;
END $$;
SELECT '검색 6종 통과';
ROLLBACK;
