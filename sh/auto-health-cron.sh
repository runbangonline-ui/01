#!/usr/bin/env bash

BLUE=http://localhost/healthz-blue
GREEN=http://localhost/healthz-green

A=$(cat /srv/monitor/active_env.json)

if [ "$A" = "blue" ]; then
    HC=$(curl -sf $BLUE || echo fail)
else
    HC=$(curl -sf $GREEN || echo fail)
fi

if [ "$HC" = "fail" ]; then
    echo "❌ 健康检查失败 -> 自动回滚"
    bash /srv/srv/sh/rollback_web.sh
else
    echo "✔ 健康正常：$A"
fi
