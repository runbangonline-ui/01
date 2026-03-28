#!/usr/bin/env bash
set -euo pipefail

ACTIVE_FILE="${ZZJT_ACTIVE_FILE:-/srv/monitor/zzjt_active_env.json}"
NGINX_TEMPLATE="${ZZJT_NGINX_TEMPLATE:-/srv/zzjt/deploy/nginx}"
TARGET_CONF="${ZZJT_NGINX_TARGET_CONF:-/etc/nginx/conf.d/upstream-active-zzjt.conf}"

if [[ ! -f "$ACTIVE_FILE" ]]; then
  echo "❌ ZZJT active env file not found: $ACTIVE_FILE" >&2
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

echo "➡ [ZZJT] 当前在线：$ACTIVE"
echo "➡ [ZZJT] 回滚至：$ROLLBACK"

ln -sfn "$NGINX_TEMPLATE/upstream-$ROLLBACK.conf" "$NGINX_TEMPLATE/upstream-active.conf"
cp "$NGINX_TEMPLATE/upstream-active.conf" "$TARGET_CONF"

nginx -t && systemctl reload nginx

echo "$ROLLBACK" > "$ACTIVE_FILE"

echo "===================================="
echo " ✔ [ZZJT] 回滚成功 → 当前在线环境：$ROLLBACK"
echo "===================================="
