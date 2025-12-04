#!/usr/bin/env bash
set -e

ACTIVE=$(cat /srv/monitor/active_env.json)

if [ "$ACTIVE" = "blue" ]; then
  NEW="green"
else
  NEW="blue"
fi

echo "➡ 当前在线：$ACTIVE"
echo "➡ 正在切换至：$NEW"

# 修改 upstream-active.conf
ln -sfn /srv/srv/nginx/upstream-$NEW.conf /srv/srv/nginx/upstream-active.conf
cp /srv/srv/nginx/upstream-active.conf /etc/nginx/conf.d/upstream-active.conf

# 重启 Nginx
nginx -t && systemctl reload nginx

echo "$NEW" > /srv/monitor/active_env.json

echo "================================"
echo " ✔ 已切换至：$NEW 环境"
echo "================================"
