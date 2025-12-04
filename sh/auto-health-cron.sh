#!/bin/bash
# ============================================================
# RBJT Global — auto-health-cron.sh
# 运行层健康监控脚本（可在 crontab 中每分钟执行）
# ============================================================

set -euo pipefail

HEALTH_URL="https://rbjtglobal.com/health"
RUNTIME_ROOT="/srv"
CURRENT_ENV=$(readlink -f "$RUNTIME_ROOT/prod")
REPORT="/srv/srv/monitor/health_check.json"

echo "==============================================="
echo "  RBJT Global — 健康检查 (cron)"
echo "==============================================="
echo "当前环境：$CURRENT_ENV"
echo "检查 URL ：$HEALTH_URL"
echo

mkdir -p "$(dirname "$REPORT")"

# ------------------------------------------------------------
# 1. HTTP 健康检查
# ------------------------------------------------------------
HTTP_CODE=$(curl -k -s -o /dev/null -w "%{http_code}" "$HEALTH_URL" || true)

if [[ "$HTTP_CODE" == "200" ]]; then
  STATUS="healthy"
else
  STATUS="unhealthy"
fi

echo "➡ HTTP 状态：$HTTP_CODE"

# ------------------------------------------------------------
# 2. Nginx 状态检查
# ------------------------------------------------------------
NGX_OK=1
nginx -t >/dev/null 2>&1 || NGX_OK=0

if [[ $NGX_OK -eq 1 ]]; then
  echo "➡ Nginx 配置：OK"
else
  echo "❌ Nginx 配置错误！"
fi

# ------------------------------------------------------------
# 3. 输出健康报告
# ------------------------------------------------------------
cat <<EOF > "$REPORT"
{
  "timestamp": "$(date -Iseconds)",
  "env": "$CURRENT_ENV",
  "url": "$HEALTH_URL",
  "http_code": "$HTTP_CODE",
  "http_status": "$STATUS",
  "nginx_config_ok": $NGX_OK
}
EOF

echo "➡ 健康报告已写入：$REPORT"
echo

# ------------------------------------------------------------
# 4. 自动回滚机制（可选）
# 如需自动回滚，取消下面注释即可
# ------------------------------------------------------------
# if [[ "$STATUS" == "unhealthy" ]]; then
#     echo "❌ 健康检查失败，执行自动回滚..."
#     bash /srv/srv/sh/rollback_web.sh
# fi
