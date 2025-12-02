#!/usr/bin/env bash
set -e

BLUE="/srv/prod-blue"
GREEN="/srv/prod-green"
PROD_LINK="/srv/prod"

if [ ! -L "$PROD_LINK" ]; then
    echo "错误：/srv/prod 不是软链接！回滚失败。"
    exit 1
fi

CURRENT=$(readlink "$PROD_LINK")

if [[ "$CURRENT" == "$BLUE" ]]; then
    TARGET="$GREEN"
    TARGET_NAME="green"
else
    TARGET="$BLUE"
    TARGET_NAME="blue"
fi

echo "==============================================="
echo " 正在执行 RBJT Global • Web 回滚"
echo " 当前生产环境：$CURRENT"
echo " 回滚目标环境：$TARGET_NAME"
echo "==============================================="

ln -sfn "$TARGET" "$PROD_LINK"

echo "{ \"active\": \"$TARGET_NAME\", \"timestamp\": \"$(date)\" }" > /srv/monitor/active_env.json

echo "回滚成功：/srv/prod → $TARGET_NAME"
