#!/bin/bash
# ===============================================
# RBJT Global — 模板层纯净性检测（v2，忽略顶层 build/）
# 模板层：/srv/srv  （只允许源码、配置、脚本）
# ===============================================

set -euo pipefail

TEMPLATE_ROOT="${1:-/srv/srv}"

echo "==============================================="
echo "   RBJT Global — 模板层纯净性检测"
echo "==============================================="
echo "模板根目录：$TEMPLATE_ROOT"
echo

if [ ! -d "$TEMPLATE_ROOT" ]; then
  echo "❌ 模板根目录不存在：$TEMPLATE_ROOT" >&2
  exit 1
fi

# 认为是“污染”的目录名（构建产物 / 缓存）
POLLUTANT_NAMES=(
  "node_modules"
  ".next"
  "out"
  "dist"
  "coverage"
  "build-cache"
  "artifacts"
  "tmp"
)

POLLUTED_PATHS=()

echo "➡ 开始扫描模板层 ..."

for name in "${POLLUTANT_NAMES[@]}"; do
  # 找出所有匹配的目录
  while IFS= read -r path; do
    # 允许顶层 build/ 目录存在（仅存放脚本），但不允许 build/out 等子目录
    if [[ "$path" == "$TEMPLATE_ROOT/build" ]]; then
      continue
    fi

    POLLUTED_PATHS+=("$path")
  done < <(find "$TEMPLATE_ROOT" -type d -name "$name" 2>/dev/null || true)
done

REPORT_DIR="$TEMPLATE_ROOT/monitor"
REPORT_FILE="$REPORT_DIR/template_purity_report.json"
mkdir -p "$REPORT_DIR"

# 生成简单 JSON 报告
{
  echo "{"
  echo "  \"template_root\": \"${TEMPLATE_ROOT}\","
  if [ "${#POLLUTED_PATHS[@]}" -eq 0 ]; then
    echo "  \"status\": \"clean\","
    echo "  \"polluted_paths\": []"
  else
    echo "  \"status\": \"polluted\","
    echo "  \"polluted_paths\": ["
    for i in "${!POLLUTED_PATHS[@]}"; do
      path="${POLLUTED_PATHS[$i]}"
      if [ "$i" -gt 0 ]; then
        echo "    ,\"$path\""
      else
        echo "    \"$path\""
      fi
    done
    echo "  ]"
  fi
  echo "}"
} > "$REPORT_FILE"

if [ "${#POLLUTED_PATHS[@]}" -eq 0 ]; then
  echo "✅ 模板层干净，无构建产物污染"
else
  echo "❌ 发现污染内容："
  for path in "${POLLUTED_PATHS[@]}"; do
    echo "   - $path"
  done
  echo
  echo "➡ 生成报告：$REPORT_FILE"
  echo "❌ 模板层存在污染，请立即清理"
  exit 1
fi

echo
echo "➡ 生成报告：$REPORT_FILE"
echo "✅ 检测完成"
