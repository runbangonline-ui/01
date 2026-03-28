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
  NEW="green"
elif [[ "$ACTIVE" == "green" ]]; then
  NEW="blue"
else
  echo "❌ Invalid active env in $ACTIVE_FILE: $ACTIVE (expected blue/green)" >&2
  exit 1
fi

echo "➡ [ZZJT] 当前在线：$ACTIVE"
echo "➡ [ZZJT] 正在切换至：$NEW"

ln -sfn "$NGINX_TEMPLATE/upstream-$NEW.conf" "$NGINX_TEMPLATE/upstream-active.conf"
cp "$NGINX_TEMPLATE/upstream-active.conf" "$TARGET_CONF"

nginx -t && systemctl reload nginx

echo "$NEW" > "$ACTIVE_FILE"

echo "================================"
echo " ✔ [ZZJT] 已切换至：$NEW 环境"
echo "================================"
