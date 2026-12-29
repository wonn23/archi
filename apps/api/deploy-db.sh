#!/usr/bin/env bash
# deploy.sh가 불러 쓰는 운영 DB 교체 함수. 혼자 실행하지 않는다.
#
# PostgreSQL 도구(pg_dump, pg_restore, psql)는 개발 DB 컨테이너(archi-postgres) 안의 것을 쓴다.
# 운영 DB 접속 정보는 서버의 .env.production에서 읽어 환경 변수로만 넘긴다. 화면과 명령줄에는 비밀번호가 남지 않는다.

SOURCE_CONTAINER="${SOURCE_CONTAINER:-archi-postgres}"
SOURCE_DB=archi
SOURCE_USER=root
BACKUP_ROOT="${BACKUP_ROOT:-$ROOT/../archi-db-backup}"
DB_CAPACITY_MB="${DB_CAPACITY_MB:-1024}"
LOCAL_STORAGE="$ROOT/apps/api/storage"

# 개발 DB에서 읽기만 한다
source_sql() {
  docker exec -e PGOPTIONS='-c default_transaction_read_only=on' "$SOURCE_CONTAINER" \
    psql -X -v ON_ERROR_STOP=1 -U "$SOURCE_USER" -d "$SOURCE_DB" -At -c "$1"
}

# 운영 DB에 접속해 컨테이너 안의 도구를 실행한다. 예: target psql -At -c '...'
target() {
  docker exec -i -e PGHOST -e PGPORT -e PGUSER -e PGPASSWORD -e PGDATABASE \
    -e PGSSLMODE=require -e PGCONNECT_TIMEOUT=15 "$SOURCE_CONTAINER" "$@"
}

target_sql() {
  target psql -X -v ON_ERROR_STOP=1 -At -c "set default_transaction_read_only=on" -c "$1" | sed '1d'
}

server_env_value() {
  printf '%s\n' "$SERVER_ENV" | sed -n "s/^$1=//p" | tail -1 | sed -E "s/^\"(.*)\"\$/\\1/; s/^'(.*)'\$/\\1/"
}

# 테이블마다 실제 행 수. "테이블|행 수"
COUNT_SQL="select relname || '|' || (xpath('/row/n/text()', query_to_xml(format('select count(*) as n from %I.%I', nspname, relname), false, true, '')))[1]
  from pg_class c join pg_namespace n on n.oid = relnamespace
  where nspname = 'public' and relkind in ('r', 'p') order by 1"

# 서버의 접속 정보를 읽고 개발 DB와 다른 DB인지 확인한다
connect_target() {
  SERVER_ENV="$(ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "grep -E '^(DB_[A-Z]+|RULE_DRAFTS_ENABLED|LAW_FILE_DIR)=' '$DEPLOY_DIR/.env.production'")" ||
    fail "$DEPLOY_DIR/.env.production 에서 DB 접속 정보를 읽지 못했습니다."
  PGHOST="$(server_env_value DB_HOSTNAME)"
  PGPORT="$(server_env_value DB_PORT)"
  PGUSER="$(server_env_value DB_USERNAME)"
  PGPASSWORD="$(server_env_value DB_PASSWORD)"
  PGDATABASE="$(server_env_value DB_DATABASE)"
  export PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE
  [[ -n "$PGHOST" && -n "$PGPORT" && -n "$PGUSER" && -n "$PGPASSWORD" && -n "$PGDATABASE" ]] ||
    fail '서버의 .env.production에 DB_HOSTNAME, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_DATABASE가 모두 있어야 합니다.'
  [[ -z "$(server_env_value LAW_FILE_DIR)" ]] ||
    fail '서버에 LAW_FILE_DIR이 있습니다. 이 스크립트는 별표 파일을 <DEPLOY_DIR>/storage에만 보냅니다.'

  docker exec "$SOURCE_CONTAINER" true 2>/dev/null ||
    fail "개발 DB 컨테이너($SOURCE_CONTAINER)가 꺼져 있습니다. Docker Desktop을 켜 주세요."

  local started
  started="$(target_sql 'select pg_postmaster_start_time()')" || fail '이 컴퓨터에서 운영 DB에 접속하지 못했습니다.'
  [[ -n "$started" && "$started" != "$(source_sql 'select pg_postmaster_start_time()')" ]] ||
    fail '서버가 가리키는 DB가 개발 DB와 같은 서버입니다. 아무것도 바꾸지 않았습니다.'

  local others
  others="$(target_sql "select string_agg(nspname, ', ') from pg_namespace where nspname !~ '^pg_' and nspname not in ('public', 'information_schema')")"
  [[ -z "$others" ]] || fail "운영 DB에 public이 아닌 스키마가 있습니다: $others. 이 스크립트는 public만 비웁니다."
}

# 넣을 데이터와 운영 상태를 확인하고 보여 준다. 아무것도 바꾸지 않는다
check_replace() {
  step '개발 DB와 엔티티 대조'
  # 코드에 맞추려면 고칠 것이 있는지만 묻는다. DB는 바꾸지 않는다.
  local schema
  schema="$(cd apps/api && NODE_ENV=development node node_modules/typeorm/cli.js -d dist/database/typeorm-cli.config.js schema:log)" ||
    fail '개발 DB와 엔티티를 대조하지 못했습니다.'
  echo "$schema"
  [[ "$schema" == *'Your schema is up to date'* ]] || fail '개발 DB의 구조가 지금 코드의 엔티티와 다릅니다.'

  step '별표 파일 확인'
  # DB가 가리키는 파일이 하나라도 없으면 운영에서도 빠진 채로 남는다.
  source_sql "select distinct file->>'storagePath' from provision_text, jsonb_array_elements(files) file where coalesce(file->>'storagePath', '') <> ''" >"$WORK/paths"
  local path missing=0
  while IFS= read -r path; do
    [[ -f "$LOCAL_STORAGE/$path" ]] || { echo "없음: $path"; missing=$((missing + 1)); }
  done <"$WORK/paths"
  ((missing == 0)) || fail "DB가 가리키는 별표 파일 ${missing}개가 apps/api/storage에 없습니다."
  echo "DB가 가리키는 파일 $(wc -l <"$WORK/paths" | tr -d ' ')개가 모두 있습니다."

  step '운영에 남은 공간 확인'
  local source_mb target_mb needed_mb limit_mb storage_mb free_mb
  source_mb="$(source_sql 'select pg_database_size(current_database()) / 1048576')"
  target_mb="$(target_sql 'select pg_database_size(current_database()) / 1048576')"
  # 한 트랜잭션으로 바꾸므로 끝날 때까지 이전 데이터, 새 데이터, 새 데이터의 WAL(예행에서 데이터의 약 1.7배)이 함께 있을 수 있다.
  needed_mb=$((target_mb + source_mb * 3))
  limit_mb=$((DB_CAPACITY_MB * 9 / 10))
  echo "DB: 교체 중 최대 약 ${needed_mb}MB (용량 ${DB_CAPACITY_MB}MB로 계산)"
  ((needed_mb <= limit_mb)) ||
    fail "운영 DB의 용량이 모자랄 수 있습니다. Aiven 요금제의 용량을 확인해 DB_CAPACITY_MB로 적어 주세요."
  storage_mb="$(du -sm "$LOCAL_STORAGE" | cut -f1)"
  free_mb="$(ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "df -Pm '$DEPLOY_DIR' | awk 'NR==2 {print \$4}'")"
  echo "서버 디스크: 별표 파일 ${storage_mb}MB, 남은 공간 ${free_mb}MB"
  ((storage_mb + 500 <= free_mb)) || [[ -n "$(ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "ls '$DEPLOY_DIR/storage' 2>/dev/null")" ]] ||
    fail '서버 디스크가 모자랍니다.'

  step '지울 데이터와 넣을 데이터'
  echo "[지움] 운영 DB $PGHOST/$PGDATABASE"
  target_sql "$COUNT_SQL" | sed 's/^/  /; s/|/: /'
  echo "[넣음] 개발 DB $SOURCE_CONTAINER/$SOURCE_DB"
  source_sql "$COUNT_SQL" | sed 's/^/  /; s/|/: /'

  local confirmed
  confirmed="$(source_sql "select count(*) from rule_set where status = '확인'")"
  if [[ "$confirmed" == 0 && "$(server_env_value RULE_DRAFTS_ENABLED)" != true ]]; then
    printf '\n\033[1;33m주의: 규칙이 모두 초안인데 서버에 RULE_DRAFTS_ENABLED=true가 없습니다.\n이대로 배포하면 건폐율·주차 등 법규 검토 결과가 나오지 않습니다.\033[0m\n'
  fi
}

# 되돌릴 수 없는 일을 하기 전에 사람이 DB 이름을 직접 입력하게 한다
confirm_target() {
  printf '\n%s\n' "$1"
  local answer="${CONFIRM_DB:-}"
  if [[ -z "$answer" ]]; then
    [[ -t 0 ]] || fail '터미널에서 직접 실행해 주세요. 확인을 입력받아야 합니다.'
    read -r -p "계속하려면 운영 DB 이름($PGDATABASE)을 입력하세요: " answer
  fi
  [[ "$answer" == "$PGDATABASE" ]] || fail '입력한 이름이 달라 멈췄습니다. 서버와 운영 DB는 바뀌지 않았습니다.'
}

# 지금 운영 DB와 서버의 앱 폴더를 되돌릴 수 있게 남긴다
backup_target() {
  step '운영 DB 백업'
  STAMP="$(date +%Y%m%d-%H%M%S)"
  BACKUP="$BACKUP_ROOT/운영-교체전-$STAMP"
  (umask 077 && mkdir -p "$BACKUP")
  (umask 077 && target pg_dump -Fc --no-owner --no-privileges >"$BACKUP/db.dump") || fail '운영 DB를 백업하지 못했습니다.'
  # 끝까지 읽어 파일이 온전한지 본다.
  docker exec -i "$SOURCE_CONTAINER" pg_restore -f /dev/null <"$BACKUP/db.dump" || fail '백업 파일을 읽지 못했습니다.'
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "rsync -a --exclude /storage/ '$DEPLOY_DIR/' '$DEPLOY_DIR.before-$STAMP/'" ||
    fail '서버의 앱 폴더를 복사해 두지 못했습니다.'
  echo "$DEPLOY_DIR.before-$STAMP" >"$BACKUP/server-dir"
  echo "$BACKUP"
}

# 덤프 파일을 받아 운영 DB의 public을 비우고 채운다.
# 비우기, 채우기, 행 수 확인이 한 트랜잭션이라 중간에 실패하면 이전 데이터가 그대로 남는다.
load_target() {
  local dump="$1"
  docker exec -i "$SOURCE_CONTAINER" pg_restore --no-owner --no-privileges -f - <"$dump" >"$WORK/load.sql" ||
    fail '덤프 파일을 읽지 못했습니다.'
  # COPY 블록마다 행을 세어, 넣은 뒤의 실제 행 수와 맞춰 본다.
  awk '
    !copying && /^COPY public\./ {table = $2; rows = 0; copying = 1; next}
    copying && $0 == "\\." {
      printf "  select count(*) into n from %s;\n  if n <> %d then raise exception \047행 수가 다릅니다: %s %%\047, n; end if;\n", table, rows, table
      copying = 0; tables++; next
    }
    copying {rows++}
    END {if (!tables) exit 1}
  ' "$WORK/load.sql" >"$WORK/checks.sql" || fail '덤프 파일에 데이터가 없습니다.'

  {
    cat <<'SQL'
set lock_timeout = '30s';
set client_min_messages = warning;
do $$
declare item record;
begin
  for item in select relname, relkind from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('v', 'm') loop
    execute format('drop %s if exists public.%I cascade', case item.relkind when 'v' then 'view' else 'materialized view' end, item.relname);
  end loop;
  for item in select relname from pg_class where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') loop
    execute format('drop table if exists public.%I cascade', item.relname);
  end loop;
  for item in select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'S' loop
    execute format('drop sequence if exists public.%I cascade', item.relname);
  end loop;
end $$;
SQL
    cat "$WORK/load.sql"
    printf 'do $$\ndeclare n bigint;\nbegin\n'
    cat "$WORK/checks.sql"
    printf 'end $$;\n'
  } | target psql -X -q -v ON_ERROR_STOP=1 --single-transaction -o /dev/null -f - || return 1
  # 권한이 없는 시스템 테이블은 건너뛰므로 그 경고는 감춘다.
  target psql -X -q -c 'set client_min_messages = error' -c 'vacuum analyze' || echo '통계를 새로 만들지 못했습니다. DB가 나중에 스스로 만듭니다.'
}

pm2_do() {
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "if pm2 describe '$APP_NAME' >/dev/null 2>&1; then pm2 $1 '$APP_NAME' >/dev/null; fi"
}

# api를 멈추고 DB를 바꾼다. DB가 바뀌지 않았으면 이전 api를 다시 켠다
swap_target() {
  step 'api 멈추기 (여기부터 다시 뜰 때까지 서비스가 멈춥니다)'
  pm2_do stop || fail 'api를 멈추지 못했습니다. 운영 DB는 바뀌지 않았습니다.'
  step '운영 DB 비우고 채우기'
  if ! (load_target "$1"); then
    pm2_do restart || echo "api를 다시 켜지 못했습니다. 서버에서 pm2 restart $APP_NAME 을 실행해 주세요." >&2
    fail '운영 DB를 바꾸지 못했습니다. 이전 데이터가 그대로 있고, 이전 api를 다시 켰습니다.'
  fi
}

send_storage() {
  "${RSYNC_STORAGE[@]}" "$@" "$LOCAL_STORAGE/" "$DEPLOY_HOST:$DEPLOY_DIR/storage/"
}

replace_target() {
  confirm_target '위의 운영 데이터를 모두 지우고 개발 DB의 데이터를 넣습니다. 지우기 전에 이 컴퓨터에 백업합니다.'
  step '개발 DB 저장'
  docker exec "$SOURCE_CONTAINER" pg_dump -Fc --no-owner --no-privileges -U "$SOURCE_USER" "$SOURCE_DB" >"$WORK/source.dump" ||
    fail '개발 DB를 저장하지 못했습니다.'
  backup_target
  step '별표 파일 보내기 (처음에는 오래 걸립니다)'
  # 이전 api가 도는 동안 보내 멈추는 시간을 줄인다. 아직은 아무것도 지우지 않는다.
  send_storage --exclude '/개정확인/' || fail '별표 파일을 보내지 못했습니다. 운영 DB는 바뀌지 않았습니다. 다시 실행하면 이어서 보냅니다.'
  swap_target "$WORK/source.dump"
  HINT="이전 DB와 앱으로 되돌리려면: ROLLBACK_DB='$BACKUP' DEPLOY_HOST=$DEPLOY_HOST pnpm deploy:api"
  # 서버에만 있는 파일과 이전 개정 확인 상태는 새 DB와 맞지 않으므로 지운다.
  send_storage --delete || fail 'DB는 바꿨지만 별표 파일을 맞추지 못했고 api가 멈춰 있습니다. REPLACE_DB=1로 다시 배포해 주세요.'
}

# 백업해 둔 DB와 앱 폴더로 되돌린다
rollback_target() {
  local folder="$1" server_dir
  [[ -f "$folder/db.dump" && -f "$folder/server-dir" ]] || fail "백업 폴더가 아닙니다: $folder"
  server_dir="$(cat "$folder/server-dir")"
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "[ -f '$server_dir/dist/main.js' ]" || fail "서버에 이전 앱 폴더가 없습니다: $server_dir"
  confirm_target "운영 DB $PGHOST/$PGDATABASE 를 지우고 $(basename "$folder") 의 데이터와 앱으로 되돌립니다."
  swap_target "$folder/db.dump"
  step '이전 앱으로 바꾸기'
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "rsync -a --delete --exclude /storage/ '$server_dir/' '$DEPLOY_DIR/'" ||
    fail "DB는 되돌렸지만 앱을 되돌리지 못했고 api가 멈춰 있습니다. 서버에서 $server_dir 을 $DEPLOY_DIR 로 복사하고 pm2 restart $APP_NAME 을 실행해 주세요."
}
