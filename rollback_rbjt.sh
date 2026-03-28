#!/usr/bin/env bash
set -euo pipefail

ACTIVE_FILE="${RBJT_ACTIVE_FILE:-/srv/monitor/active_env.json}"
NGINX_TEMPLATE="${RBJT_NGINX_TEMPLATE:-/srv/srv/deploy/nginx}"
TARGET_CONF="${RBJT_NGINX_TARGET_CONF:-/etc/nginx/conf.d/upstream-active.conf}"

if [[ ! -f "$ACTIVE_FILE" ]]; then
  echo "❌ RBJT active env file not found: $ACTIVE_FILE" >&2
  exit 1
fi

ACTIVE=$(tr -d '[:space:]' < "$ACTIVE_FILE")
if [[ "$ACTIVE" == "blue" ]]; then
  ROLLBACK="green"
elif [[ "$ACTIVE" == "green" ]]; then
  ROLLBACK="blue"
else
  echo "❌ Invalid active env in $ACTIVE_FILE: $ACTIVE (expected blue/green)" >&2
  exit 1
fi

echo "➡ [RBJT] 当前在线：$ACTIVE"
echo "➡ [RBJT] 回滚至：$ROLLBACK"

ln -sfn "$NGINX_TEMPLATE/upstream-$ROLLBACK.conf" "$NGINX_TEMPLATE/upstream-active.conf"
cp "$NGINX_TEMPLATE/upstream-active.conf" "$TARGET_CONF"

nginx -t && systemctl reload nginx

echo "$ROLLBACK" > "$ACTIVE_FILE"

echo "===================================="
echo " ✔ [RBJT] 回滚成功 → 当前在线环境：$ROLLBACK"
echo "===================================="
