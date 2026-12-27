-- psql -XqAt -v ON_ERROR_STOP=1 로 실행하고 복원 전후 결과를 diff로 비교한다.
-- 대용량 테이블은 전체 행을 읽는다. 원문·검토 입력은 출력하지 않는다.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL search_path = pg_catalog;
SET LOCAL timezone = 'UTC';
SELECT '함수',p.oid::regprocedure,proowner::regrole,
       ARRAY(SELECT x::text FROM unnest(coalesce(p.proacl,acldefault('f',p.proowner))) x ORDER BY x::text),
       sha256(convert_to(pg_get_functiondef(p.oid),'UTF8'))
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname IN ('ledger','stage','search','bulk','ops')
AND NOT EXISTS (SELECT FROM pg_depend WHERE classid='pg_proc'::regclass
  AND objid=p.oid AND deptype='e')
ORDER BY p.oid::regprocedure::text COLLATE "C";
SELECT '트리거',tgrelid::regclass,tgname,tgenabled,pg_get_triggerdef(oid,true)
FROM pg_trigger WHERE NOT tgisinternal
ORDER BY tgrelid::regclass::text COLLATE "C",tgname COLLATE "C";
SELECT '뷰',schemaname,viewname,sha256(convert_to(definition,'UTF8'))
FROM pg_views WHERE schemaname IN ('ledger','stage','search','bulk','ops')
ORDER BY schemaname,viewname;
SELECT '권한',c.oid::regclass,c.relowner::regrole,ARRAY(SELECT a::text FROM unnest(coalesce(c.relacl,acldefault(CASE WHEN relkind='S' THEN 's'::"char" ELSE 'r'::"char" END,c.relowner))) a ORDER BY a::text)
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('ledger','stage','search','bulk','ops') AND relkind IN ('r','v','S')
ORDER BY c.oid::regclass::text COLLATE "C";
SELECT '열권한',a.attrelid::regclass,a.attname,ARRAY(SELECT x::text FROM unnest(a.attacl) x ORDER BY x::text)
FROM pg_attribute a JOIN pg_class c ON c.oid=a.attrelid JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname IN ('ledger','stage','search','bulk','ops') AND a.attacl IS NOT NULL
ORDER BY a.attrelid::regclass::text COLLATE "C",a.attnum;
SELECT '확장',extname,extversion FROM pg_extension ORDER BY extname;
SELECT format('SELECT %L,%L,last_value,is_called FROM %I.%I','시퀀스',schemaname||'.'||sequencename,schemaname,sequencename)
FROM pg_sequences WHERE schemaname IN ('ledger','stage','search','bulk','ops') ORDER BY schemaname,sequencename
\gexec
SELECT format('SELECT %L,%L,count(*),sha256(string_agg(h, %L::bytea ORDER BY h)) FROM
 (SELECT sha256(convert_to(to_jsonb(t)::text,%L)) h FROM %I.%I t) rows',
 '데이터',schemaname||'.'||tablename,'','UTF8',schemaname,tablename)
FROM pg_tables WHERE schemaname IN ('ledger','stage','search','bulk','ops') ORDER BY schemaname,tablename
\gexec
ROLLBACK;
