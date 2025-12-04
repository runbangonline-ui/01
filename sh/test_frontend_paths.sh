#!/usr/bin/env bash
set -euo pipefail

ROOT="${1:-/srv/srv}"
PATTERN="frontend"
SEARCH_PATHS=(
  "$ROOT/sh"
  "$ROOT/source"
  "$ROOT/prod-blue"
  "$ROOT/prod-green"
)

EXCLUDES=(
  --glob '!**/out/**'
  --glob '!**/release/**'
  --glob '!**/node_modules/**'
  --glob '!**/.next/**'
  --glob '!**/test_frontend_paths.sh'
)

found_any=0
for path in "${SEARCH_PATHS[@]}"; do
  if [ ! -e "$path" ]; then
    echo "[INFO] 跳过不存在的路径：$path"
    continue
  fi

  echo "[CHECK] 扫描 $path 中的残留前端路径..."
  if rg "$PATTERN" "$path" "${EXCLUDES[@]}"; then
    found_any=1
  else
    echo "[OK] 未发现包含 '$PATTERN' 的引用"
  fi
  echo

done

if [ "$found_any" -ne 0 ]; then
  echo "❌ 检测到仍包含 '$PATTERN' 的引用，请修复后重试。"
  exit 1
fi

echo "✅ 已完成扫描，未发现旧的 frontend 路径引用。"
