#!/bin/bash
# ============================================================
# RBJT Global — rollback_web.sh
# 回滚到上一个成功的蓝绿环境
# ============================================================

set -euo pipefail

BLUE="/srv/prod-blue"
GREEN="/srv/prod-green"
PROD="/srv/prod"

echo "==============================================="
echo "    RBJT Global — Web Rollback"
echo "==============================================="

if [[ ! -L "$PROD" ]]; then
  echo "❌ /srv/prod 不是软连接，无法回滚"
  exit 1
fi

CURRENT=$(readlink -f "$PROD")

echo "当前环境：$CURRENT"
echo

if [[ "$CURRENT" == "$BLUE" ]]; then
  echo "➡ 回滚到 GREEN"
  ln -sfn "$GREEN" "$PROD"
else
  echo "➡ 回滚到 BLUE"
  ln -sfn "$BLUE" "$PROD"
fi

echo "➡ 重新加载 Nginx ..."
nginx -t
systemctl reload nginx

echo "==============================================="
echo "🎉 回滚完成！当前环境：$(readlink -f /srv/prod)"
echo "==============================================="
