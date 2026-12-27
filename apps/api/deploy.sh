#!/usr/bin/env bash
# api를 내 컴퓨터에서 빌드해 운영 서버로 보내고 pm2로 다시 띄운다.
#
#   DEPLOY_HOST=root@<서버 IP> pnpm deploy:api
#
# 환경 변수
#   DEPLOY_HOST   (필수) SSH 접속 대상. 예: root@223.130.155.227
#   DEPLOY_DIR    서버에 둘 폴더. 기본값 /opt/archi-api
#   DEPLOY_PORT   서버에서 api가 듣는 포트. 배포 뒤 상태 확인에 쓴다. 기본값 8000
#   ALLOW_DIRTY=1 커밋하지 않은 변경이 있어도 배포한다
#   DRY_RUN=1     서버에서 바뀔 파일만 보여 주고, 보내거나 재시작하지 않는다
#   SKIP_MIGRATION=1  DB 마이그레이션을 건너뛴다. 마이그레이션이 없는 배포나 DB를 따로 손볼 때만 쓴다
#   SKIP_SEED=1   규칙·조례 시드를 건너뛴다. 시드를 바꾸지 않은 배포나 DB를 따로 손볼 때만 쓴다
#   REPLACE_DB=1  운영 DB의 데이터를 모두 지우고 시드 파일(db:seed:dump로 저장한 개발 DB)로 채운다.
#                 DB_CAPACITY_MB(DB 요금제의 저장 용량)가 함께 필요하다. 지우기 전에 이 컴퓨터에 백업한다
#
# 서버에는 Node.js와 pm2만 있으면 된다. 환경 변수 파일(<DEPLOY_DIR>/.env.production)은
# 서버에서 직접 만들어 두고, 이 스크립트는 그 파일을 보내지도 지우지도 않는다.
# 검토 기록 계정의 비밀번호(LEGAL_DB_WRITER_PASSWORD) 한 줄만 REPLACE_DB=1일 때 서버 파일에 맞춰 넣는다.
# 파일을 보낸 뒤 pm2를 다시 띄우기 전에 서버에서 DB 마이그레이션과
# 규칙·조례 시드를 차례로 실행한다(이미 실행한 마이그레이션과 이미 있는 규칙은 건너뛴다).
set -euo pipefail

: "${DEPLOY_HOST:?DEPLOY_HOST를 정해 주세요. 예: DEPLOY_HOST=root@223.130.155.227 pnpm deploy:api}"
DEPLOY_DIR="${DEPLOY_DIR:-/opt/archi-api}"
DEPLOY_PORT="${DEPLOY_PORT:-8000}"
APP_NAME="archi-api"

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

step() { printf '\n\033[1;36m▶ %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31m✖ %s\033[0m\n' "$1" >&2; exit 1; }

# 커밋하지 않은 코드가 운영에 섞여 들어가지 않게 한다. 무엇이 배포됐는지 커밋으로 추적하기 위함이다.
if [[ -z "${ALLOW_DIRTY:-}" && -n "$(git status --porcelain)" ]]; then
  git status --short
  fail '커밋하지 않은 변경이 있습니다. 커밋한 뒤 배포하거나 ALLOW_DIRTY=1을 붙여 주세요.'
fi
COMMIT="$(git rev-parse --short HEAD)"

# 묶은 결과는 실행마다 새 임시 폴더에 만들고, 끝나면(실패해도) 지운다.
WORK="$(mktemp -d)"
OUT="$WORK/archi-api"
# SSH 연결 하나를 rsync·ssh가 함께 쓰게 해 비밀번호를 한 번만 묻게 한다.
# 소켓 경로는 104바이트를 넘으면 안 되는데 macOS의 mktemp 기본 경로는 길어서 /tmp 아래에 따로 둔다.
SOCK_DIR="$(mktemp -d /tmp/archi-ssh.XXXXXX)"
SSH_OPTS=(-o ControlMaster=auto -o "ControlPath=$SOCK_DIR/%C" -o ControlPersist=120)
cleanup() {
  ssh "${SSH_OPTS[@]}" -O exit "$DEPLOY_HOST" >/dev/null 2>&1 || true
  rm -rf "$WORK" "$SOCK_DIR"
}
trap cleanup EXIT

step "빌드 ($COMMIT)"
pnpm --filter @archi/api build

step '운영 의존성과 함께 묶기'
# 모노레포 node_modules는 여러 패키지가 함께 쓰는 구조라, api만 혼자 실행되는 폴더를 따로 만든다.
# --prod: 빌드 도구(devDependencies)는 빼고, --legacy: inject-workspace-packages 설정 없이 deploy를 쓴다.
pnpm --filter @archi/api deploy --prod --legacy "$OUT" >/dev/null
# dist는 .gitignore에 있어 deploy가 복사하지 않으므로 따로 넣는다.
cp -R apps/api/dist "$OUT/dist"
echo "$COMMIT" >"$OUT/REVISION"

# --delete: 로컬에서 지운 파일은 서버에서도 지운다. --exclude: 서버의 .env.* 는 보내지도 지우지도 않는다.
RSYNC=(rsync -az --delete --exclude '.env.*' -e "ssh ${SSH_OPTS[*]}")

if [[ -n "${DRY_RUN:-}" ]]; then
  step "서버에서 바뀔 파일 ($DEPLOY_HOST:$DEPLOY_DIR)"
  "${RSYNC[@]}" -n --itemize-changes "$OUT/" "$DEPLOY_HOST:$DEPLOY_DIR/"
  echo
  echo 'DRY_RUN이라 보내거나 재시작하지 않았습니다.'
  exit 0
fi

step "서버 확인 ($DEPLOY_HOST)"
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "
  set -e
  command -v node >/dev/null || { echo '서버에 Node.js가 없습니다.' >&2; exit 1; }
  command -v pm2 >/dev/null || { echo '서버에 pm2가 없습니다. npm install -g pm2 로 설치해 주세요.' >&2; exit 1; }
  mkdir -p '$DEPLOY_DIR'
  [ -f '$DEPLOY_DIR/.env.production' ] || { echo '$DEPLOY_DIR/.env.production 이 없습니다. 서버에서 먼저 만들어 주세요.' >&2; exit 1; }
"

step '파일 보내기'
"${RSYNC[@]}" "$OUT/" "$DEPLOY_HOST:$DEPLOY_DIR/"

if [[ -n "${REPLACE_DB:-}" ]]; then
  step '운영 DB를 시드로 채우기'
  # Docker와 시드 파일이 있는 이 컴퓨터에서 실행한다. 접속 정보는 apps/api/.env.production에서 읽는다.
  # 채우기 시작한 때부터 api가 다시 뜰 때까지 조회가 실패한다.
  (cd apps/api && NODE_ENV=production node dist/database/db-seed/cli.js load) ||
    fail '운영 DB를 채우지 못해 api를 다시 띄우지 않았습니다. 위 오류를 확인해 주세요.'
  grep '^LEGAL_DB_WRITER_PASSWORD=' apps/api/.env.production | ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "
    set -e
    umask 077
    cd '$DEPLOY_DIR'
    { grep -v '^LEGAL_DB_WRITER_PASSWORD=' .env.production; echo; cat; } >.env.production.new
    mv .env.production.new .env.production
  " || fail 'DB는 채웠지만 검토 기록 계정의 비밀번호를 서버에 보내지 못했습니다. apps/api/.env.production의 LEGAL_DB_WRITER_PASSWORD를 서버 파일에 넣고 REPLACE_DB 없이 다시 배포해 주세요.'
fi

step 'DB 확인'
# 시드로 채우지 않은 DB에서는 새 코드가 돌지 않는다. 실행 중인 api를 멈추기 전에 확인한다.
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "cd '$DEPLOY_DIR' && NODE_ENV=production node dist/database/db-seed/cli.js ready" ||
  fail 'DB나 서버 설정이 새 코드와 맞지 않아 api를 다시 띄우지 않았습니다. 처음 배포한다면 REPLACE_DB=1을 붙여 주세요.'

step 'DB 마이그레이션'
# 새 코드를 띄우기 전에 DB를 먼저 맞춘다. 실패하면 set -e로 여기서 멈춰 pm2를 다시 띄우지 않으므로,
# 실행 중인 api는 이전 코드 그대로 남는다(서버 폴더의 파일만 새것이다. 원인을 고친 뒤 다시 배포한다).
# 접속 정보는 <DEPLOY_DIR>/.env.production에서 읽고, 어느 DB에 붙는지는 '[typeorm] NODE_ENV=… → 호스트/DB' 줄로 보인다.
# 서버에는 빌드 도구가 없으므로 운영 의존성에 든 typeorm을 node로 직접 실행하고, 빌드된 dist의 설정과 마이그레이션을 쓴다.
if [[ -n "${SKIP_MIGRATION:-}" ]]; then
  echo 'SKIP_MIGRATION이라 마이그레이션을 건너뜁니다.'
else
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "
    set -e
    cd '$DEPLOY_DIR'
    export NODE_ENV=production
    node node_modules/typeorm/cli.js -d dist/database/typeorm-cli.config.js migration:run
  " || fail '마이그레이션이 실패해 api를 다시 띄우지 않았습니다. 위 오류를 고친 뒤 다시 배포해 주세요. 이미 실행된 마이그레이션은 건너뜁니다.'
fi

step '규칙·조례 시드'
# 시드는 여러 번 실행해도 결과가 같고, 사람이 대조·승인한 규칙은 바꾸지 않는다. 마이그레이션이 만든 테이블에 넣으므로 그다음에 실행한다.
# 하나라도 실패하면 마이그레이션 때처럼 여기서 멈춰 실행 중인 api는 이전 코드로 남는다. 다시 배포하면 남은 것만 들어간다.
if [[ -n "${SKIP_SEED:-}" ]]; then
  echo 'SKIP_SEED라 시드를 건너뜁니다.'
else
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "
    set -e
    cd '$DEPLOY_DIR'
    export NODE_ENV=production
    node dist/database/seeds/seed-regulation-limits.js
    node dist/database/seeds/seed-building-ordinance-clauses.js
    node dist/database/seeds/seed-parking-requirements.js
    node dist/database/seeds/seed-open-space.js
    node dist/database/seeds/seed-setback.js
  " || fail '시드가 실패해 api를 다시 띄우지 않았습니다. 위 오류를 고친 뒤 다시 배포해 주세요. 이미 들어간 규칙은 다시 넣지 않습니다.'
fi

step 'pm2로 다시 띄우기'
# NODE_ENV=production이어야 .env.production을 읽는다. 처음이면 start, 이미 있으면 새 환경 변수로 restart 한다.
ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "
  set -e
  cd '$DEPLOY_DIR'
  export NODE_ENV=production
  if pm2 describe '$APP_NAME' >/dev/null 2>&1; then
    pm2 restart '$APP_NAME' --update-env
  else
    pm2 start dist/main.js --name '$APP_NAME'
  fi
  pm2 save >/dev/null
"

step '상태 확인'
# DB 접속(실패 시 최대 5번 재시도)까지 끝나야 포트가 열리므로 90초까지 기다린다.
if ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "
  for i in \$(seq 1 90); do
    curl -fs -o /dev/null http://127.0.0.1:$DEPLOY_PORT/ && exit 0
    sleep 1
  done
  exit 1
"; then
  printf '\n\033[1;32m✔ 배포 완료 (%s)\033[0m\n' "$COMMIT"
else
  ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "pm2 logs '$APP_NAME' --lines 40 --nostream" || true
  fail "90초 안에 http://127.0.0.1:$DEPLOY_PORT/ 가 응답하지 않습니다. 위 로그를 확인해 주세요."
fi
