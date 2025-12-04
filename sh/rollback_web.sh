#!/usr/bin/env bash
set -e

ACTIVE=$(cat /srv/monitor/active_env.json)
NGINX_TEMPLATE=/srv/srv/deploy/nginx

if [ "$ACTIVE" = "blue" ]; then
  ROLLBACK="green"
else
  ROLLBACK="blue"
fi

echo "➡ 当前在线：$ACTIVE"
echo "➡ 回滚至：$ROLLBACK"

ln -sfn $NGINX_TEMPLATE/upstream-$ROLLBACK.conf $NGINX_TEMPLATE/upstream-active.conf
cp $NGINX_TEMPLATE/upstream-active.conf /etc/nginx/conf.d/upstream-active.conf

nginx -t && systemctl reload nginx

echo "$ROLLBACK" > /srv/monitor/active_env.json

echo "===================================="
echo " ✔ 回滚成功 → 当前在线环境：$ROLLBACK"
echo "===================================="
