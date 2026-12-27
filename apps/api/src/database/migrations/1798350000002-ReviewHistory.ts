import type {MigrationInterface, QueryRunner} from 'typeorm'

// 복귀 및 v2·v3 전용 저장 절차. 기존 트리거와 실행 권한을 보존한다.
const topicCount =
  "(SELECT count(*) FROM ledger.topic WHERE catalog=NEW.catalog AND action='신축')"
const guard = (
  count: string,
) => `CREATE OR REPLACE FUNCTION stage.record_history() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE r jsonb:=NEW.result; s stage.history_stamp; b record; fid bigint; n int;
BEGIN
 PERFORM pg_advisory_xact_lock(179824,3);
 PERFORM pg_advisory_xact_lock(179824,5);
 SELECT * INTO STRICT s FROM stage.history_stamp;
 IF (NEW.token,NEW.generation_id,NEW.known_at,NEW.versions,NEW.catalog_hash,NEW.catalog,NEW.epochs)
 IS DISTINCT FROM (s.token,s.generation::bigint,s.known_at,s.versions,s.catalog,s.name,s.epochs)
 OR NEW.expires_at<=clock_timestamp() THEN RAISE EXCEPTION '검토 기준 변경' USING ERRCODE='40001'; END IF;
 IF TG_OP='INSERT' THEN
 IF NEW.state<>'시작' OR NEW.step<>0 OR r IS NOT NULL THEN RAISE EXCEPTION '시작 상태 오류'; END IF;
 RETURN NEW; END IF;
 IF OLD.state NOT IN ('시작','중단') OR NEW.step<>OLD.step+1 OR r IS NULL OR
 (r->>'runId',r->>'generationId',r->>'catalog',r->>'asOf',r->>'automaticComparison',r->>'complete')
 IS DISTINCT FROM (NEW.id::text,NEW.generation_id::text,NEW.catalog,NEW.as_of::text,'false'::text,'false'::text)
 OR NEW.state<>(CASE WHEN (r#>>'{progress,remaining}')::int>0 THEN '중단' ELSE '저장완료' END)
 OR jsonb_array_length(r->'items')<>${count} THEN RAISE EXCEPTION '진행점 오류'; END IF;
`
const paths = ` FOR b IN
 WITH paths AS (
 SELECT i->>'code' code,i->>'reason' reason,p,pn FROM jsonb_array_elements(r->'items') i
 LEFT JOIN LATERAL jsonb_array_elements(i->'branches') WITH ORDINALITY a(p,pn) ON true
 UNION ALL SELECT code,'추가 경로 검토',p,pn FROM jsonb_array_elements(r->'routes') WITH ORDINALITY a(p,pn),
 LATERAL unnest(CASE p->>'key' WHEN 'A' THEN ARRAY['01'] WHEN 'B' THEN ARRAY['01'] WHEN '계획영향' THEN ARRAY['13']
 WHEN 'BCR' THEN ARRAY['건폐율'] WHEN 'FAR' THEN ARRAY['용적률'] ELSE ARRAY['건폐율','용적률'] END) code)
 SELECT t.id,x.* FROM paths x JOIN ledger.topic t ON t.code=x.code AND t.catalog IN (NEW.catalog,'M05-v1') AND t.action='신축'
 LOOP
`
const legacy = ` INSERT INTO ledger.finding(review_id,topic_id,context,applicability,verdict,status,reasons,output)
 VALUES(NEW.id,b.id,jsonb_build_array(NEW.step,b.p->'key',b.pn,b.p->'zone',b.p->'use'),'미확인','보류',
 coalesce(b.p->>'status','미확인'),jsonb_build_array(b.reason,'미승인',b.p->'requests'),
 jsonb_build_object('at',statement_timestamp(),'holds',NEW.token,'formula',null,'comparison',null,'intermediate',null,'branch',b.p)) RETURNING id INTO fid;
 INSERT INTO ledger.evidence
 SELECT fid,f.id,e->>'role',jsonb_agg(jsonb_build_object('source',e,'edges',b.p->'relations','effect','보류','branch',b.p->'key') ORDER BY ord)
 FROM jsonb_array_elements(b.p->'evidence') WITH ORDINALITY a(e,ord)
 JOIN ledger.fragment f ON f.id=(e->>'fragmentId')::bigint AND f.digest=e->>'contentHash' AND f.edition_id=(e->>'editionId')::bigint
 WHERE e->>'state'='위치확인' GROUP BY f.id,e->>'role';
 GET DIAGNOSTICS n=ROW_COUNT;
 IF n<>(SELECT count(DISTINCT (e->>'fragmentId',e->>'role')) FROM jsonb_array_elements(b.p->'evidence') e WHERE e->>'state'='위치확인') THEN RAISE EXCEPTION '근거 불일치'; END IF;
 INSERT INTO ledger.frontier
 SELECT fid,jsonb_build_array(NEW.id,b.code,b.p->'zone',b.p->'use',NEW.as_of,k),k,'미완료'
 FROM jsonb_array_elements(r->'pendingPaths') k
 WHERE starts_with(k->>'key',concat(b.p->>'key','/',coalesce(b.p->>'zone','지역미정'),'/',coalesce(b.p->>'use','용도미정'),'/'))
 ON CONFLICT DO NOTHING;
 END LOOP;
 RETURN NEW;
END $$;`
const oldLinks = `CREATE OR REPLACE FUNCTION stage.save_links_v4() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'pg_catalog'
    AS $$
DECLARE n integer;
BEGIN
 IF NEW.engine<>'S5-A-v4' THEN RETURN NEW; END IF;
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
END $$;`
const v4Guard = `
 IF NEW.engine='S5-A-v4' THEN
 IF jsonb_typeof(r->'items') IS DISTINCT FROM 'array'
 OR (SELECT count(DISTINCT i->>'code') FROM jsonb_array_elements(r->'items') i)<>${topicCount}
 OR EXISTS(SELECT FROM jsonb_array_elements(r->'items') i WHERE
 i->>'verdict' IS DISTINCT FROM '보류' OR i->>'applicability' IS DISTINCT FROM '미확인'
 OR NOT EXISTS(SELECT FROM ledger.topic t WHERE t.catalog=NEW.catalog AND t.code=i->>'code' AND t.action='신축'))
 OR r->'complete' IS DISTINCT FROM 'false'::jsonb OR r->'automaticComparison' IS DISTINCT FROM 'false'::jsonb
 OR jsonb_typeof(r->'routes') IS DISTINCT FROM 'array'
 OR jsonb_typeof(r->'pendingPaths') IS DISTINCT FROM 'array'
 OR (r#>>'{progress,remaining}')::int IS NULL OR (r#>>'{progress,remaining}')::int<0
 OR r#>'{supplement,freshness}' IS DISTINCT FROM NEW.input->'freshness'
 OR NEW.input->'freshness' IS NULL OR jsonb_typeof(r#>'{supplement,links}') IS DISTINCT FROM 'array'
 THEN RAISE EXCEPTION '검토 결과 오류'; END IF;
 RETURN NEW;
 END IF;
`

// 자식 테이블 권한을 노출하지 않는 제한된 일괄 입력. 분기와 경로는 서비스가 결정한다.
const store = `
CREATE FUNCTION stage.store_history(rid uuid, seq integer, plan jsonb) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE v ledger.review; x jsonb; fid bigint; tid bigint;
BEGIN
 SELECT * INTO STRICT v FROM ledger.review WHERE id=rid AND step=seq AND seq>0 AND engine='S5-A-v4' FOR UPDATE;
 IF EXISTS(SELECT FROM ledger.finding WHERE review_id=rid AND context->>0=seq::text)
 OR jsonb_array_length(plan->'findings') IS NULL OR jsonb_array_length(plan->'findings')=0
 THEN RAISE EXCEPTION '저장 단계 오류'; END IF;
 FOR x IN SELECT value FROM jsonb_array_elements(plan->'findings') LOOP
 IF x#>'{context,0}' IS DISTINCT FROM to_jsonb(seq) THEN RAISE EXCEPTION '단계 불일치'; END IF;
 SELECT id INTO STRICT tid FROM ledger.topic WHERE code=x->>'code' AND catalog IN (v.catalog,'M05-v1') AND action='신축';
 INSERT INTO ledger.finding(review_id,topic_id,context,applicability,verdict,status,reasons,output)
 VALUES(rid,tid,x->'context','미확인','보류',x->>'status',x->'reasons',(x->'output')||jsonb_build_object('at',statement_timestamp())) RETURNING id INTO fid;
 INSERT INTO ledger.evidence SELECT fid,fragment,role,route FROM jsonb_to_recordset(x->'evidence') a(fragment bigint,role text,route jsonb);
 INSERT INTO ledger.frontier(finding_id,visit_key,pending,state) SELECT DISTINCT fid,visit,pending,'미완료' FROM jsonb_to_recordset(x->'frontier') a(visit jsonb,pending jsonb);
 END LOOP;
 INSERT INTO ledger.history_link SELECT rid,seq,previous,current_id,relation,reason FROM jsonb_to_recordset(plan->'links') a(previous bigint,current_id bigint,relation text,reason text);
END $$;
ALTER FUNCTION stage.store_history(uuid,integer,jsonb) OWNER TO cw1_ddl;
REVOKE ALL ON FUNCTION stage.store_history(uuid,integer,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION stage.store_history(uuid,integer,jsonb) TO archi_dev_app,cw1_writer;
`

// 결과만 직접 갱신하거나 근거·경로 일부를 누락해도 커밋되지 않게 독립 대조한다.
const verify = `
CREATE OR REPLACE FUNCTION stage.save_links_v4() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE r jsonb:=NEW.result; b record; fid bigint; n int:=0;
BEGIN
 IF NEW.engine<>'S5-A-v4' THEN RETURN NEW; END IF;
 IF NEW.expires_at<=clock_timestamp() THEN RAISE EXCEPTION '임시 기록 만료' USING ERRCODE='40001'; END IF;
 ${paths}
 n:=n+1;
 SELECT id INTO STRICT fid FROM ledger.finding
 WHERE review_id=NEW.id AND topic_id=b.id AND rule_id IS NULL
 AND context=jsonb_build_array(NEW.step,b.p->'key',b.pn,b.p->'zone',b.p->'use')
 AND status=coalesce(b.p->>'status','미확인')
 AND reasons=jsonb_build_array(b.reason,'미승인',b.p->'requests')
 AND output-'at'=jsonb_build_object('holds',NEW.token,'formula',null,'comparison',null,'intermediate',null,'branch',b.p);
 IF EXISTS(
 WITH expected AS (
 SELECT (e->>'fragmentId')::bigint fragment_id,e->>'role' role,
 jsonb_agg(jsonb_build_object('source',e,'edges',b.p->'relations','effect','보류','branch',b.p->'key') ORDER BY ord) route,
 bool_and(f.id IS NOT NULL) valid
 FROM jsonb_array_elements(b.p->'evidence') WITH ORDINALITY a(e,ord)
 LEFT JOIN ledger.fragment f ON f.id=(e->>'fragmentId')::bigint AND f.digest=e->>'contentHash' AND f.edition_id=(e->>'editionId')::bigint
 WHERE e->>'state'='위치확인' GROUP BY 1,2)
 SELECT FROM expected FULL JOIN (SELECT * FROM ledger.evidence WHERE finding_id=fid) actual USING(fragment_id,role)
 WHERE expected.valid IS NOT TRUE OR expected.route IS DISTINCT FROM actual.route
 ) THEN RAISE EXCEPTION '근거 불일치'; END IF;
 IF EXISTS(
 WITH expected AS (
 SELECT DISTINCT jsonb_build_array(NEW.id,b.code,b.p->'zone',b.p->'use',NEW.as_of,k) visit_key,k pending
 FROM jsonb_array_elements(r->'pendingPaths') k
 WHERE starts_with(k->>'key',concat(b.p->>'key','/',coalesce(b.p->>'zone','지역미정'),'/',coalesce(b.p->>'use','용도미정'),'/')))
 SELECT FROM expected FULL JOIN (SELECT * FROM ledger.frontier WHERE finding_id=fid) actual USING(visit_key)
 WHERE expected.pending IS DISTINCT FROM actual.pending OR actual.state IS DISTINCT FROM '미완료'
 ) THEN RAISE EXCEPTION '대기 경로 불일치'; END IF;
 END LOOP;
 IF n=0 OR n<${topicCount} OR n<>(SELECT count(*) FROM ledger.finding WHERE review_id=NEW.id AND context->>0=NEW.step::text)
 THEN RAISE EXCEPTION '검토 행 불일치'; END IF;
 IF EXISTS(
 WITH expected AS (
 SELECT p.id previous,c.id current_id,v->>'relation' relation,v->>'reason' reason,
 (p.work_id=c.work_id AND p.edition_id<>c.edition_id) valid
 FROM jsonb_array_elements(r#>'{supplement,links}') v
 LEFT JOIN ledger.fragment p ON p.id=(v#>>'{previous,fragmentId}')::bigint AND p.digest=v#>>'{previous,contentHash}' AND p.edition_id=(v#>>'{previous,editionId}')::bigint
 LEFT JOIN ledger.fragment c ON c.id=(v#>>'{current,fragmentId}')::bigint AND c.digest=v#>>'{current,contentHash}' AND c.edition_id=(v#>>'{current,editionId}')::bigint)
 SELECT FROM expected FULL JOIN (SELECT * FROM ledger.history_link WHERE review_id=NEW.id AND step=NEW.step) actual USING(previous,current_id,relation,reason)
 WHERE expected.valid IS NOT TRUE OR actual.review_id IS NULL)
 OR (SELECT count(*) FROM ledger.history_link WHERE review_id=NEW.id AND step=NEW.step)<>jsonb_array_length(r#>'{supplement,links}')
 THEN RAISE EXCEPTION '판본 대조 근거 불일치'; END IF;
 RETURN NEW;
END $$;
`

export class ReviewHistory1798350000002 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
 LOCK TABLE ledger.review IN ACCESS EXCLUSIVE MODE;
 REVOKE UPDATE,DELETE ON ledger.review FROM archi_dev_app;
 GRANT UPDATE(state,step,result) ON ledger.review TO archi_dev_app;
 REVOKE INSERT,UPDATE,DELETE ON ledger.finding,ledger.evidence,ledger.frontier,ledger.history_link FROM archi_dev_app;
 ${guard(`(CASE WHEN NEW.engine='S5-A-v4' THEN ${topicCount} ELSE 14 END)`)}${v4Guard}${paths}${legacy}
 ${store}
 ${verify}
 DROP TRIGGER save_links_v4 ON ledger.review;
 CREATE CONSTRAINT TRIGGER save_links_v4 AFTER UPDATE ON ledger.review DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION stage.save_links_v4();
 REVOKE EXECUTE ON FUNCTION stage.save_links_v4() FROM PUBLIC;
 `)
  }
  async down(queryRunner: QueryRunner) {
    await queryRunner.query(`
 LOCK TABLE ledger.review IN ACCESS EXCLUSIVE MODE;
 DROP TRIGGER save_links_v4 ON ledger.review;
 DROP FUNCTION stage.store_history(uuid,integer,jsonb);
 ${guard('14')}${paths}${legacy}
 ${oldLinks}
 GRANT EXECUTE ON FUNCTION stage.save_links_v4() TO PUBLIC;
 CREATE TRIGGER save_links_v4 AFTER UPDATE ON ledger.review FOR EACH ROW EXECUTE FUNCTION stage.save_links_v4();
 REVOKE UPDATE(state,step,result) ON ledger.review FROM archi_dev_app;
 GRANT UPDATE,DELETE ON ledger.review TO archi_dev_app;
 GRANT INSERT,UPDATE,DELETE ON ledger.finding,ledger.evidence,ledger.frontier,ledger.history_link TO archi_dev_app;
 `)
  }
}
