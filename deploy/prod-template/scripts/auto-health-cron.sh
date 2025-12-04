#!/usr/bin/env bash

BLUE=http://localhost/healthz-blue
GREEN=http://localhost/healthz-green
SCRIPT_ROOT=/srv/srv/deploy/prod-template/scripts

A=$(cat /srv/monitor/active_env.json)

if [ "$A" = "blue" ]; then
    HC=$(curl -sf $BLUE || echo fail)
else
    HC=$(curl -sf $GREEN || echo fail)
fi

if [ "$HC" = "fail" ]; then
    echo "❌ 健康检查失败 -> 自动回滚"
    bash $SCRIPT_ROOT/rollback_web.sh
else
    echo "✔ 健康正常：$A"
fi
