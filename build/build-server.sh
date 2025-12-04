#!/bin/bash
set -euo pipefail

echo "=============================================="
echo " RBJT Global – Build Server Script (v2.0)"
echo " 模板层打包（CI 不构建前端）"
echo "=============================================="

BUILD_DIR="build/artifacts"

# 清理旧构建
rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR"

echo "➡ 复制模板目录到 artifacts..."

# 必须存在的目录
rsync -av source "$BUILD_DIR"/
rsync -av nginx "$BUILD_DIR"/
rsync -av prod-blue "$BUILD_DIR"/
rsync -av prod-green "$BUILD_DIR"/
rsync -av env "$BUILD_DIR"/
rsync -av sh "$BUILD_DIR"/

echo "➡ 模板复制完成（CI 未构建前端，由 VPS 构建 Blue-Green）"

echo "=============================================="
echo " Build server script finished."
echo "=============================================="
