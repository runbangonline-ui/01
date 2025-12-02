#!/usr/bin/env bash
set -e

URL="https://rbjtglobal.com"
LOG="/srv/monitor/web_health.log"

STATUS=$(curl -k -o /dev/null -s -w "%{http_code}" "$URL")

TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")

if [[ "$STATUS" == "200" ]]; then
    echo "[$TIMESTAMP] OK 200" >> "$LOG"
    exit 0
else
    echo "[$TIMESTAMP] FAIL $STATUS" >> "$LOG"
    
    # 健康检查失败自动回滚（可选）：
    # bash /srv/sh/rollback_web.sh
    
    exit 1
fi
