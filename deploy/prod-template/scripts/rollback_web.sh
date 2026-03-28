#!/usr/bin/env bash
set -e

ACTIVE_FILE=/srv/monitor/active_env.json
NGINX_TEMPLATE=/srv/srv/deploy/nginx
RUNTIME_NGINX_DIR=/srv/nginx

parse_active_env() {
  if [ ! -f "$ACTIVE_FILE" ]; then
    echo "blue"
    return
  fi

  local raw value
  raw=$(cat "$ACTIVE_FILE")
  value=$(echo "$raw" | sed -n 's/.*"active"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
  if [ -z "$value" ]; then
    value=$(echo "$raw" | tr -d '" ')
  fi
  value=${value#prod-}

  if [ "$value" != "blue" ] && [ "$value" != "green" ]; then
    value="blue"
  fi

  echo "$value"
}

sync_site_confs() {
  mkdir -p "$RUNTIME_NGINX_DIR/conf.d" /etc/nginx/conf.d
  cp "$NGINX_TEMPLATE/conf.d/zzjt.net.conf" "$RUNTIME_NGINX_DIR/conf.d/zzjt.net.conf"
  cp "$NGINX_TEMPLATE/conf.d/rbjtglobal.com.conf" "$RUNTIME_NGINX_DIR/conf.d/rbjtglobal.com.conf"
  cp "$RUNTIME_NGINX_DIR/conf.d/zzjt.net.conf" /etc/nginx/conf.d/zzjt.net.conf
  cp "$RUNTIME_NGINX_DIR/conf.d/rbjtglobal.com.conf" /etc/nginx/conf.d/rbjtglobal.com.conf
}

ACTIVE=$(parse_active_env)

if [ "$ACTIVE" = "blue" ]; then
  ROLLBACK="green"
else
  ROLLBACK="blue"
fi

echo "➡ 当前在线：$ACTIVE"
echo "➡ 回滚至：$ROLLBACK"

ln -sfn "$NGINX_TEMPLATE/upstream-$ROLLBACK.conf" "$NGINX_TEMPLATE/upstream-active.conf"

sync_site_confs
cp "$NGINX_TEMPLATE/upstream-active.conf" /etc/nginx/conf.d/upstream-active.conf

nginx -t && systemctl reload nginx

echo "{\"active\":\"prod-$ROLLBACK\"}" > "$ACTIVE_FILE"

echo "===================================="
echo " ✔ 回滚成功 → 当前在线环境：$ROLLBACK"
echo "===================================="
