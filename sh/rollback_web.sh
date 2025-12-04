#!/usr/bin/env bash
set -e

ACTIVE=$(cat /srv/monitor/active_env.json)

if [ "$ACTIVE" = "blue" ]; then
  ROLLBACK="green"
else
  ROLLBACK="blue"
fi

echo "➡ 当前在线：$ACTIVE"
echo "➡ 回滚至：$ROLLBACK"

ln -sfn /srv/srv/nginx/upstream-$ROLLBACK.conf /srv/srv/nginx/upstream-active.conf
cp /srv/srv/nginx/upstream-active.conf /etc/nginx/conf.d/upstream-active.conf

nginx -t && systemctl reload nginx

echo "$ROLLBACK" > /srv/monitor/active_env.json

echo "===================================="
echo " ✔ 回滚成功 → 当前在线环境：$ROLLBACK"
echo "===================================="
