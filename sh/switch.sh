#!/bin/bash
# ============================================================
# RBJT Global — switch.sh (蓝绿环境手动切换 v5.0)
# ============================================================

set -e

TARGET="$1"

if [[ "$TARGET" != "blue" && "$TARGET" != "green" ]]; then
    echo "❌ 用法：bash switch.sh blue|green"
    exit 1
fi

TEMPLATE_ROOT="/srv/srv/nginx"
UPSTREAM_ACTIVE="$TEMPLATE_ROOT/upstream-active.conf"
UPSTREAM_TARGET="$TEMPLATE_ROOT/upstream-$TARGET.conf"

RUNTIME_ROOT="/srv"
TARGET_ENV="$RUNTIME_ROOT/prod-$TARGET"

echo "==============================================="
echo "   RBJT Global — 手动切换到 $TARGET 环境"
echo "==============================================="

if [[ ! -d "$TARGET_ENV" ]]; then
    echo "❌ 目标环境不存在：$TARGET_ENV"
    exit 1
fi

echo "➡ 更新 upstream-active.conf → $TARGET"
ln -sf "$UPSTREAM_TARGET" "$UPSTREAM_ACTIVE"

echo "➡ 更新 /srv/prod → 指向 $TARGET_ENV"
rm -f "$RUNTIME_ROOT/prod"
ln -s "$TARGET_ENV" "$RUNTIME_ROOT/prod"

systemctl reload nginx

echo "==============================================="
echo "✔ 已手动切换到：$TARGET"
echo "==============================================="
