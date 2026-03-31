#!/bin/bash
set -euo pipefail

############################################################
# RBJT Global – Full E2E Health Checker (local-friendly)
############################################################

BASE_URL="${BASE_URL:-http://127.0.0.1:9000}"
REPORT_DIR="${REPORT_DIR:-$(pwd)/monitor}"
REPORT_MD="$REPORT_DIR/ai_e2e_check_report.generated.md"
REPORT_JSON="$REPORT_DIR/ai_e2e_check_summary.json"

mkdir -p "$REPORT_DIR"
: > "$REPORT_MD"

log() { echo -e "[INFO] $1"; }
fail() { echo -e "[ERROR] $1"; }
write_md() { echo -e "$1" >> "$REPORT_MD"; }

write_md "# RBJT Global – 自动化 E2E 健康检查报告"
write_md "生成时间：$(date -u +'%Y-%m-%dT%H:%M:%SZ')"
write_md "BASE_URL：$BASE_URL\n"

summary_gateway="fail"
summary_frontend="fail"
summary_register="fail"
summary_login="fail"
summary_cart="skip"
summary_order="skip"
summary_payment="skip"
summary_quote="skip"

log "1) Gateway 健康检查"
if curl -fsS "$BASE_URL/health" | grep -q '"status":"ok"'; then
  summary_gateway="ok"
  write_md "### Gateway：✅ 正常"
else
  write_md "### Gateway：❌ 异常"
fi

log "2) 前端页面检查"
if curl -fsS "$BASE_URL/" | grep -qi '<html'; then
  summary_frontend="ok"
  write_md "### Frontend：✅ 正常"
else
  write_md "### Frontend：❌ 无响应"
fi

TMP_EMAIL="tester_$(date +%s)@example.com"
TMP_PASS="Rbjt!23456"
TOKEN=""
ORDER_ID=""

log "3) 用户注册"
REGISTER_RES=$(curl -sS -X POST "$BASE_URL/api/auth/register" -H "Content-Type: application/json" \
  -d "{\"email\":\"$TMP_EMAIL\",\"password\":\"$TMP_PASS\"}" || true)

if echo "$REGISTER_RES" | grep -q '"status":"ok"'; then
  summary_register="ok"
  TOKEN=$(echo "$REGISTER_RES" | python3 -c 'import sys, json; print(json.loads(sys.stdin.read()).get("token", ""))')
  write_md "### 注册：✅ 成功（$TMP_EMAIL）"
else
  write_md "### 注册：❌ 失败"
  write_md "\`\`\`json\n$REGISTER_RES\n\`\`\`"
fi

log "4) 用户登录"
LOGIN_RES=$(curl -sS -X POST "$BASE_URL/api/auth/login" -H "Content-Type: application/json" \
  -d "{\"email\":\"$TMP_EMAIL\",\"password\":\"$TMP_PASS\"}" || true)

if echo "$LOGIN_RES" | grep -q '"status":"ok"'; then
  summary_login="ok"
  TOKEN=$(echo "$LOGIN_RES" | python3 -c 'import sys, json; print(json.loads(sys.stdin.read()).get("token", ""))')
  write_md "### 登录：✅ 成功"
else
  write_md "### 登录：❌ 失败"
  write_md "\`\`\`json\n$LOGIN_RES\n\`\`\`"
fi

if [ -n "$TOKEN" ]; then
  log "5) 购物车 -> 下单 -> 支付"

  ADD_CART_RES=$(curl -sS -X POST "$BASE_URL/api/cart/add" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d '{"productId":1,"quantity":1}' || true)

  if echo "$ADD_CART_RES" | grep -q '"status":"ok"'; then
    summary_cart="ok"
    write_md "### 加购：✅ 成功"
  else
    summary_cart="fail"
    write_md "### 加购：❌ 失败"
    write_md "\`\`\`json\n$ADD_CART_RES\n\`\`\`"
  fi

  SUBMIT_RES=$(curl -sS -X POST "$BASE_URL/api/order/submit" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" || true)

  if echo "$SUBMIT_RES" | grep -q '"status":"ok"'; then
    summary_order="ok"
    ORDER_ID=$(echo "$SUBMIT_RES" | python3 -c 'import sys, json; print(json.loads(sys.stdin.read()).get("order", {}).get("id", ""))')
    write_md "### 下单：✅ 成功（订单 $ORDER_ID）"
  else
    summary_order="fail"
    write_md "### 下单：❌ 失败"
    write_md "\`\`\`json\n$SUBMIT_RES\n\`\`\`"
  fi

  if [ -n "$ORDER_ID" ]; then
    PAY_RES=$(curl -sS -X POST "$BASE_URL/api/payment/pay" \
      -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: application/json" \
      -d "{\"orderId\":$ORDER_ID}" || true)

    if echo "$PAY_RES" | grep -q '"status":"ok"'; then
      summary_payment="ok"
      write_md "### 支付：✅ 成功"
    else
      summary_payment="fail"
      write_md "### 支付：❌ 失败"
      write_md "\`\`\`json\n$PAY_RES\n\`\`\`"
    fi
  fi
fi

log "6) 报价链路"
QUOTE_RES=$(curl -sS -X POST "$BASE_URL/api/quotes/calculate" -H "Content-Type: application/json" -d '{
  "customer_name":"QA Bot",
  "customer_email":"qa@example.com",
  "destination_country":"AE",
  "incoterm":"FOB",
  "source_site":"rbjtglobal.com",
  "items":[
    {
      "product_sku":"SK-001",
      "product_name":"Demo Part",
      "quantity":100,
      "unit_cost_usd":0.58,
      "weight_kg":15,
      "volume_cbm":0.08,
      "carton_count":4
    }
  ]
}' || true)

if echo "$QUOTE_RES" | grep -q '"status":"ok"'; then
  summary_quote="ok"
  write_md "### 报价：✅ 成功"
else
  summary_quote="fail"
  write_md "### 报价：❌ 失败"
  write_md "\`\`\`json\n$QUOTE_RES\n\`\`\`"
fi

python3 <<EOF_JSON
import json
summary = {
  "timestamp": "$(date -u +'%Y-%m-%dT%H:%M:%SZ')",
  "base_url": "$BASE_URL",
  "gateway": "$summary_gateway",
  "frontend": "$summary_frontend",
  "register": "$summary_register",
  "login": "$summary_login",
  "cart": "$summary_cart",
  "order": "$summary_order",
  "payment": "$summary_payment",
  "quote": "$summary_quote",
  "test_user_email": "$TMP_EMAIL"
}
with open("$REPORT_JSON", "w", encoding="utf-8") as f:
  json.dump(summary, f, ensure_ascii=False, indent=2)
EOF_JSON

write_md "\n---\n检查完成，JSON：$REPORT_JSON"

log "Markdown: $REPORT_MD"
log "JSON: $REPORT_JSON"
