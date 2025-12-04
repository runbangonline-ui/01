#!/bin/bash
# ============================================================
# RBJT Global — deploy_web.sh (部署入口脚本 v7.0)
# ============================================================

set -e

SCRIPT_DIR="/srv/srv/sh"
MONITOR_DIR="/srv/srv/monitor"
ACTIVE_FILE="$MONITOR_DIR/active_env.json"

mkdir -p "$MONITOR_DIR"

# ------------------------------------------------------------
# 1. 确定当前激活环境
# ------------------------------------------------------------
if [[ -f "$ACTIVE_FILE" ]]; then
    CURRENT=$(jq -r '.active' "$ACTIVE_FILE")
else
    CURRENT="green"
fi

if [[ "$CURRENT" == "blue" ]]; then
    TARGET="green"
else
    TARGET="blue"
fi

echo "==============================================="
echo "  RBJT Global — deploy_web.sh"
echo "==============================================="
echo "当前环境：$CURRENT"
echo "目标环境：$TARGET"
echo

# ------------------------------------------------------------
# 2. 执行 01.sh 构建目标环境
# ------------------------------------------------------------
echo "➡ 运行 01.sh 进行构建..."
bash "$SCRIPT_DIR/01.sh" "$TARGET"

# ------------------------------------------------------------
# 3. 健康检查
# ------------------------------------------------------------
echo "➡ 执行健康检查..."

sleep 2

URL="https://rbjtglobal.com/health"
RETRY=6
SUCCESS=0

for i in $(seq 1 $RETRY); do
    STATUS=$(curl -k -s -o /dev/null -w "%{http_code}" "$URL")
    echo "检查 #$i ：HTTP $STATUS"

    if [[ "$STATUS" == "200" ]]; then
        SUCCESS=1
        break
    fi

    sleep 3
done

if [[ $SUCCESS -eq 0 ]]; then
    echo "❌ 健康检查失败，部署终止！"
    exit 1
fi

echo "✔ 健康检查通过"

# ------------------------------------------------------------
# 4. 更新 active_env.json
# ------------------------------------------------------------
echo "{\"active\":\"$TARGET\"}" > "$ACTIVE_FILE"

echo "✔ active_env.json 已更新 → $TARGET"
echo

echo "==============================================="
echo "  部署成功 → 当前运行环境：$TARGET"
echo "==============================================="
exit 0
