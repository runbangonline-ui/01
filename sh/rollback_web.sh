#!/bin/bash
# ============================================================
# RBJT Global — rollback_web.sh (自动回滚 v6.0)
# ============================================================

set -e

MONITOR_DIR="/srv/srv/monitor"
ACTIVE_FILE="$MONITOR_DIR/active_env.json"

if [[ ! -f "$ACTIVE_FILE" ]]; then
    echo "❌ active_env.json 不存在，无法执行回滚。"
    exit 1
fi

CURRENT=$(jq -r '.active' "$ACTIVE_FILE")

if [[ "$CURRENT" == "blue" ]]; then
    TARGET="green"
else
    TARGET="blue"
fi

echo "==============================================="
echo "   RBJT Global — 回滚到 $TARGET 环境"
echo "==============================================="

bash /srv/srv/sh/switch.sh "$TARGET"

echo "{\"active\":\"$TARGET\"}" > "$ACTIVE_FILE"

echo "✔ 回滚完成，新激活环境：$TARGET"
echo "==============================================="
