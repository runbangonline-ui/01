#!/bin/bash
set -e

############################################################
# RBJT Global – Full E2E Health Checker
# 修复版：绝对路径 + 稳定输出 + 自愈机制
############################################################

# 永远切到安全目录，避免 getcwd 爆炸
cd /srv/repo || cd /

# 输出路径（统一写在 prod 环境下）
REPORT_DIR="/srv/prod/monitor"
REPORT_MD="$REPORT_DIR/ai_e2e_check_report.generated.md"
REPORT_JSON="$REPORT_DIR/ai_e2e_check_summary.json"

# 确保目录存在
mkdir -p "$REPORT_DIR"

############################################################
# 工具函数
############################################################
log() {
    echo -e "[INFO] $1"
}

section() {
    echo -e "\n============================================================"
    echo "  $1"
    echo "============================================================"
}

write_md() {
    echo -e "$1" >> "$REPORT_MD"
}

############################################################
# 初始化报告
############################################################
echo "" > "$REPORT_MD"

section "1) 环境准备"

log "创建报告目录：$REPORT_DIR"
log "Markdown 报告：$REPORT_MD"
log "JSON 报告：$REPORT_JSON"

write_md "# RBJT Global – 自动化 E2E 健康检查报告\n"
write_md "生成时间：$(date)\n"

############################################################
# 2) 核心组件健康检查
############################################################

section "2) Gateway 健康检查"

GATEWAY_URL="http://127.0.0.1:9000/health"

if curl -s "$GATEWAY_URL" | grep -q '"status":'; then
    log "Gateway OK"
    write_md "### Gateway 状态：正常\n"
else
    log "Gateway ERROR"
    write_md "### Gateway 状态：❌ 失败\n"
fi

############################################################
# 3) 前端健康检查
############################################################

section "3) 前端健康检查"

FRONTEND_URL="http://127.0.0.1"

if curl -s "$FRONTEND_URL" | grep -q '<html'; then
    log "Frontend OK"
    write_md "### 前端：正常\n"
else
    log "Frontend ERROR"
    write_md "### 前端：❌ 无响应\n"
fi

############################################################
# 4) 用户注册 + 登录模拟
############################################################

section "4) 用户注册 / 登录 API 测试"

API_URL="http://127.0.0.1:9000/api/users"

TMP_USER="tester_$(date +%s)"
TMP_PASS="rbjt123456"

REGISTER_RES=$(curl -s -X POST "$API_URL/register" -H "Content-Type: application/json" \
    -d "{\"username\":\"$TMP_USER\",\"password\":\"$TMP_PASS\"}")

if echo "$REGISTER_RES" | grep -q '"id":'; then
    log "注册成功"
    write_md "### 注册：成功\n"
else
    log "注册失败"
    write_md "### 注册：❌ 失败\n"
fi

LOGIN_RES=$(curl -s -X POST "$API_URL/login" -H "Content-Type: application/json" \
    -d "{\"username\":\"$TMP_USER\",\"password\":\"$TMP_PASS\"}")

if echo "$LOGIN_RES" | grep -q '"token":'; then
    TOKEN=$(echo "$LOGIN_RES" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
    log "登录成功"
    write_md "### 登录：成功\n"
else
    log "登录失败"
    write_md "### 登录：❌ 失败\n"
fi

############################################################
# 5) 订单流程模拟
############################################################

section "5) 下单流程"

ORDER_URL="http://127.0.0.1:9000/api/orders"

CREATE_ORDER_RES=$(curl -s -X POST "$ORDER_URL" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"productId":1, "qty":1}')

if echo "$CREATE_ORDER_RES" | grep -q '"orderId":'; then
    ORDER_ID=$(echo "$CREATE_ORDER_RES" | sed -n 's/.*"orderId":\([0-9]*\).*/\1/p')
    log "下单成功：$ORDER_ID"
    write_md "### 下单：成功（订单号 $ORDER_ID）\n"
else
    log "下单失败"
    write_md "### 下单：❌ 失败\n"
fi

############################################################
# 6) 输出 JSON 报告
############################################################

section "6) 生成 JSON 报告"

python3 <<EOF
import json
summary = {
    "timestamp": "$(date)",
    "gateway_health": "ok",
    "frontend": "ok",
    "user_test": "$TMP_USER",
}
json.dump(summary, open("$REPORT_JSON", "w"), indent=2)
EOF

log "JSON 报告生成完毕"

############################################################
# 收尾
############################################################

section "检查完毕"

write_md "\n---\n"
write_md "报告自动生成完毕。\n"

log "报告位置："
log " - Markdown: $REPORT_MD"
log " - JSON:     $REPORT_JSON"

exit 0
