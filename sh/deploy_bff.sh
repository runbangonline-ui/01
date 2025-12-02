#!/usr/bin/env bash
# RBJT Global - BFF 部署脚本（非 Docker 版，使用 Node/pm2）
#
# 用法（由 GitHub Actions 调用）：
#   bash /srv/sh/deploy_bff.sh web-bff /srv/tmp/web-bff.tar.gz
#
# 约定：
#   - 部署目录：/srv/bff/<name>
#   - main 入口：dist/app.js（可按你真实情况改）

set -euo pipefail

NAME="${1:-}"
TARBALL="${2:-}"

if [ -z "$NAME" ] || [ -z "$TARBALL" ]; then
  echo "[ERROR] 用法：deploy_bff.sh <name> <tarball>"
  exit 1
fi

if [ ! -f "$TARBALL" ]; then
  echo "[ERROR] 找不到 tar 包：$TARBALL"
  exit 1
fi

TARGET_DIR="/srv/bff/$NAME"

echo "==> 部署 BFF：$NAME"
echo "    目标目录：$TARGET_DIR"

mkdir -p "$TARGET_DIR"

echo "==> 清理旧代码..."
rm -rf "${TARGET_DIR:?}/"*

echo "==> 解压新版本..."
tar xzf "$TARBALL" -C "$TARGET_DIR"

cd "$TARGET_DIR"

# 可选：如果你不想依赖打包里的 node_modules，可以在这里重新安装生产依赖
# echo '==> 安装生产依赖...'
# npm install --production

# 使用 pm2 管理进程（推荐生产环境这样做）
ENTRY_FILE="dist/app.js"

if ! command -v pm2 >/dev/null 2>&1; then
  echo "[WARN] pm2 未安装，使用 node 直接启动（你可以改成 systemd 或自行管理）"
  # 简单版：杀掉旧进程再起新进程（仅供测试环境）
  pkill -f "$ENTRY_FILE" || true
  nohup node "$ENTRY_FILE" > "/srv/bff/${NAME}.log" 2>&1 &
  echo "==> 已使用 node 启动 $NAME（非 pm2）"
  exit 0
fi

echo "==> 使用 pm2 管理 BFF：$NAME"

if pm2 describe "$NAME" >/dev/null 2>&1; then
  pm2 restart "$NAME"
else
  pm2 start "$ENTRY_FILE" --name "$NAME"
fi

pm2 save

echo "==> BFF 部署完成：$NAME"
