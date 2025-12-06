#!/bin/bash
set -euo pipefail

SCRIPT_DIR=$(cd -- "$(dirname "${BASH_SOURCE[0]}")" && pwd)
REPO_ROOT=$(cd -- "$SCRIPT_DIR/.." && pwd)
cd "$REPO_ROOT"

echo "=============================================="
echo " RBJT Global – Build Server Script (single env)"
echo " 模板层打包（CI 不构建前端）"
echo " 工作目录: $REPO_ROOT"
echo "=============================================="

BUILD_DIR="$REPO_ROOT/build/artifacts"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

copy_if_exists() {
  local DIR=$1
  if [ -d "$DIR" ]; then
    echo "➡ 复制目录: $DIR"
    rsync -av "$DIR" "$BUILD_DIR"/
  else
    echo "⚠️ 跳过（不存在）: $DIR"
  fi
}

echo "➡ 扫描并复制模板目录..."

copy_if_exists source
copy_if_exists deploy
copy_if_exists sh

echo "=============================================="
echo "✔ 模板打包完成（单环境 SSR 部署）"
echo "=============================================="
