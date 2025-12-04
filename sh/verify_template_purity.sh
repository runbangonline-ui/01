#!/bin/bash
# ============================================================
# RBJT Global — verify_template_purity.sh
# 检测模板层 /srv/srv 是否被构建产物污染
# ============================================================

set -euo pipefail

TEMPLATE_ROOT="/srv/srv"
REPORT="$TEMPLATE_ROOT/monitor/template_purity_report.json"

echo "==============================================="
echo "   RBJT Global — 模板层纯净性检测"
echo "==============================================="
echo "模板根目录：$TEMPLATE_ROOT"
echo

# 创建 monitor 目录
mkdir -p "$(dirname "$REPORT")"

# 禁止出现的构建产物
BAD_PATTERNS=(
  "node_modules"
  "out"
  "dist"
  "build"
  ".next"
  "*.tar"
  "*.tar.gz"
  "*.zip"
  "Dockerfile.generated"
)

FOUND=0
echo "➡ 开始扫描模板层 ..."

TMP_FILE=$(mktemp)

for P in "${BAD_PATTERNS[@]}"; do
  MATCH=$(find "$TEMPLATE_ROOT" -name "$P" 2>/dev/null || true)

  if [[ -n "$MATCH" ]]; then
    echo "❌ 发现污染内容：$P"
    echo "$MATCH"
    echo "$MATCH" >> "$TMP_FILE"
    FOUND=1
  fi
done

# 检查 prod-blue/prod-green 中是否出现 out/node_modules
for ENV in prod-blue prod-green; do
  ENV_PATH="$TEMPLATE_ROOT/$ENV"

  if [[ -d "$ENV_PATH" ]]; then
    if find "$ENV_PATH" -name "node_modules" | grep -q .; then
      echo "❌ 模板环境 $ENV 出现 node_modules（污染）"
      find "$ENV_PATH" -name "node_modules" >> "$TMP_FILE"
      FOUND=1
    fi

    if find "$ENV_PATH" -name "out" | grep -q .; then
      echo "❌ 模板环境 $ENV 出现 out/ 构建产物（污染）"
      find "$ENV_PATH" -name "out" >> "$TMP_FILE"
      FOUND=1
    fi
  fi
done

echo
echo "➡ 生成报告：$REPORT"

if [[ $FOUND -eq 0 ]]; then
  cat <<EOF > "$REPORT"
{
  "status": "clean",
  "message": "no build artifacts found in /srv/srv",
  "details": []
}
EOF

  echo "✔ 模板层完全干净"
else
cat <<EOF > "$REPORT"
{
  "status": "polluted",
  "message": "template layer contains build artifacts",
  "details": [
$(awk '{print "    \""$0"\","}' "$TMP_FILE")
  ]
}
EOF

  echo "❌ 模板层存在污染，请立即清理"
fi

rm -f "$TMP_FILE"
echo
