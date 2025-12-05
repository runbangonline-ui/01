#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global — Automatic DB Migration System"
echo "=============================================="

# MySQL 容器名称
MYSQL_CONTAINER="rbjt-mysql"

# 数据库配置
DB_NAME="rbjt_prod"
DB_USER="rbjt_app"
DB_PASS="zzb12580@2025"

# Migration 文件目录（来自当前激活环境）
MIG_DIR="/srv/prod-active/source/packages/db/migrations"

# 历史执行记录文件
HISTORY_FILE="/srv/prod-active/source/packages/db/migration_history.json"

mkdir -p "$(dirname $HISTORY_FILE)"

# 如果没有记录文件则创建
if [ ! -f "$HISTORY_FILE" ]; then
  echo "[]" > "$HISTORY_FILE"
fi

echo "➡ Migration 目录：$MIG_DIR"

# 已执行 migration 列表
APPLIED=$(cat "$HISTORY_FILE")

# 执行每个 migration SQL
for FILE in $(ls $MIG_DIR/*.sql 2>/dev/null | sort); do

  NAME=$(basename "$FILE")

  # 检查是否已执行
  if echo "$APPLIED" | grep -q "$NAME"; then
    echo "✔ 已执行：$NAME"
    continue
  fi

  echo "➡ 执行 migration：$NAME"

  # 执行 SQL（通过 Docker 容器执行）
  docker exec -i $MYSQL_CONTAINER \
    mysql -u$DB_USER -p$DB_PASS $DB_NAME < "$FILE"

  echo "✔ 成功：$NAME"

  # 写入执行记录
  TMP=$(mktemp)
  jq ". += [\"$NAME\"]" "$HISTORY_FILE" > "$TMP"
  mv "$TMP" "$HISTORY_FILE"

done

echo "=============================================="
echo "✔ 所有数据库迁移已完成"
echo "=============================================="
