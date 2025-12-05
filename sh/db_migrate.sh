#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global — Automatic Database Migration"
echo "=============================================="

# MySQL 容器名
MYSQL_CONTAINER="rbjt-mysql"

# 数据库
DB_NAME="rbjt"
DB_USER="root"
DB_PASS="你的数据库密码"   # ← 必须替换成真实的！！！

# Migration 路径（来自当前 prod-active）
MIG_DIR="/srv/prod-active/source/packages/db/migrations"

# 已执行记录文件
HISTORY_FILE="/srv/prod-active/source/packages/db/migration_history.json"

# 如果没有记录文件则创建
if [ ! -f "$HISTORY_FILE" ]; then
  echo "[]" > "$HISTORY_FILE"
fi

echo "➡ Migration 目录：$MIG_DIR"

# 获取已执行 migration 列表
APPLIED=$(cat "$HISTORY_FILE")

# 遍历 migrations 目录下的所有 SQL 文件
for FILE in $(ls $MIG_DIR/*.sql | sort); do

  NAME=$(basename "$FILE")

  # 检查是否已执行
  if echo "$APPLIED" | grep -q "$NAME"; then
    echo "✔ 已执行：$NAME"
    continue
  fi

  echo "➡ 执行 migration：$NAME"

  # 执行 SQL（使用 Docker 容器）
  docker exec -i $MYSQL_CONTAINER mysql -u$DB_USER -p$DB_PASS $DB_NAME < "$FILE"

  echo "✔ 成功：$NAME"

  # 写入执行记录
  TMP=$(mktemp)
  jq ". += [\"$NAME\"]" "$HISTORY_FILE" > "$TMP"
  mv "$TMP" "$HISTORY_FILE"

done

echo "=============================================="
echo "✔ 所有 migration 已完成"
echo "=============================================="
