#!/usr/bin/env bash
# RBJT Global - 数据库迁移脚本（MySQL 版）
#
# 用法：
#   由 GitHub Actions 调用：
#     bash /srv/sh/db_migrate.sh
#
# 约定：
#   - 迁移 SQL 目录：/srv/database/migrations/*.sql
#   - 已执行记录文件：/srv/database/.migrations_applied
#   - DB 环境变量文件：/srv/env/prod/app.env（可按需调整路径）

set -euo pipefail

MIGRATIONS_DIR="/srv/database/migrations"
APPLIED_FILE="/srv/database/.migrations_applied"
ENV_FILE="/srv/env/prod/app.env"

if [ ! -d "$MIGRATIONS_DIR" ]; then
  echo "[ERROR] 迁移目录不存在：$MIGRATIONS_DIR"
  exit 1
fi

if [ ! -f "$ENV_FILE" ]; then
  echo "[ERROR] 找不到数据库环境变量文件：$ENV_FILE"
  exit 1
fi

# 读取环境变量（只导入 DB_* 开头的）
set -a
source "$ENV_FILE"
set +a

: "${DB_HOST:?需要在 $ENV_FILE 中设置 DB_HOST}"
: "${DB_USER:?需要在 $ENV_FILE 中设置 DB_USER}"
: "${DB_PASS:?需要在 $ENV_FILE 中设置 DB_PASS}"
: "${DB_NAME:?需要在 $ENV_FILE 中设置 DB_NAME}"
DB_PORT="${DB_PORT:-3306}"

touch "$APPLIED_FILE"

echo "==> 开始执行数据库迁移..."
echo "    DB: $DB_USER@$DB_HOST:$DB_PORT/$DB_NAME"
echo "    MIGRATIONS_DIR: $MIGRATIONS_DIR"

# 排序后执行，确保按文件名顺序
APPLIED_LIST="$(cat "$APPLIED_FILE" || true)"

shopt -s nullglob
for sql in "$MIGRATIONS_DIR"/*.sql; do
  base="$(basename "$sql")"

  if grep -Fxq "$base" <<< "$APPLIED_LIST"; then
    echo "    已执行，跳过：$base"
    continue
  fi

  echo "==> 执行迁移：$base"

  mysql \
    -h"$DB_HOST" \
    -P"$DB_PORT" \
    -u"$DB_USER" \
    -p"$DB_PASS" \
    "$DB_NAME" < "$sql"

  echo "$base" >> "$APPLIED_FILE"
done
shopt -u nullglob

echo "==> 数据库迁移完成。"
