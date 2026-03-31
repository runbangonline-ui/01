#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
COMPOSE_FILE="$ROOT_DIR/docker-compose.mysql.yml"
DB_NAME="${MYSQL_DATABASE:-rbjt_prod}"
DB_USER="${MYSQL_USER:-rbjt_app}"
DB_PASS="${MYSQL_PASSWORD:-rbjt_app_pwd}"
ROOT_PASS="${MYSQL_ROOT_PASSWORD:-root123456}"

log() { echo "[db-bootstrap] $*"; }

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "缺少命令: $1" >&2
    exit 1
  fi
}

mysql_exec() {
  local sql="$1"
  docker compose -f "$COMPOSE_FILE" exec -T mysql \
    mysql -uroot -p"$ROOT_PASS" -e "$sql"
}

apply_sql_file() {
  local file="$1"
  local key="$2"

  local applied
  applied=$(docker compose -f "$COMPOSE_FILE" exec -T mysql \
    mysql -N -B -uroot -p"$ROOT_PASS" "$DB_NAME" \
    -e "SELECT COUNT(*) FROM schema_migrations WHERE migration_key='${key}';")

  if [[ "$applied" == "1" ]]; then
    log "跳过已执行 migration: $key"
    return 0
  fi

  log "执行 migration: $key"
  docker compose -f "$COMPOSE_FILE" exec -T mysql \
    sh -c "mysql -uroot -p\"$ROOT_PASS\" \"$DB_NAME\"" < "$file"

  mysql_exec "INSERT INTO \`${DB_NAME}\`.schema_migrations (migration_key) VALUES ('${key}');"
}

require_cmd docker

log "启动 MySQL 容器..."
docker compose -f "$COMPOSE_FILE" up -d mysql >/dev/null

log "等待 MySQL 健康检查通过..."
for i in $(seq 1 60); do
  status=$(docker inspect --format='{{json .State.Health.Status}}' rbjt-mysql 2>/dev/null || true)
  if [[ "$status" == '"healthy"' ]]; then
    break
  fi
  sleep 2
  if [[ "$i" == "60" ]]; then
    echo "MySQL 启动超时，请检查容器日志: docker logs rbjt-mysql" >&2
    exit 1
  fi
done

log "确保业务数据库与账号存在..."
mysql_exec "CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql_exec "CREATE USER IF NOT EXISTS '${DB_USER}'@'%' IDENTIFIED BY '${DB_PASS}';"
mysql_exec "GRANT ALL PRIVILEGES ON \`${DB_NAME}\`.* TO '${DB_USER}'@'%'; FLUSH PRIVILEGES;"

mysql_exec "CREATE TABLE IF NOT EXISTS \`${DB_NAME}\`.schema_migrations (id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY, migration_key VARCHAR(255) NOT NULL UNIQUE, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);"

for file in "$ROOT_DIR"/migrations/*.sql; do
  key="$(basename "$file")"
  apply_sql_file "$file" "$key"
done

apply_sql_file "$ROOT_DIR/seed.sql" "seed.sql"
apply_sql_file "$ROOT_DIR/seed_quote_engine.sql" "seed_quote_engine.sql"

cat <<INFO

✅ MySQL 已就绪：
  Host: 127.0.0.1
  Port: ${MYSQL_PORT:-3306}
  DB:   ${DB_NAME}
  User: ${DB_USER}

建议在服务环境中设置：
  DB_HOST=127.0.0.1
  DB_USER=${DB_USER}
  DB_PASS=${DB_PASS}
  DB_NAME=${DB_NAME}

INFO
