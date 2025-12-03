#!/usr/bin/env bash
# RBJT Global — 前端蓝绿静态发布脚本（新版：使用外置源代码）
# 用法：在 VPS 上运行：
#   cd /srv
#   bash /srv/sh/deploy_web.sh

set -euo pipefail

echo "=============================================="
echo "   RBJT Global — 前端蓝绿静态发布（新版）"
echo "=============================================="

# ========= 你的前端源代码真实位置（非常重要） =========
FRONTEND_APP_DIR="/srv/srv/source/frontend/apps/web"
BUILD_CMD="pnpm install && pnpm run build:static"
BUILD_OUTPUT_DIR="$FRONTEND_APP_DIR/out"
# ====================================================

BLUE_DIR="/srv/prod-blue"
GREEN_DIR="/srv/prod-green"
PROD_LINK="/srv/prod"
NGINX_ROOT_TARGET="release/web"
HEALTH_URL="https://rbjtglobal.com"

# ---------- 兼容旧脚本：创建 /srv/env 软链接 ----------
if [ ! -L "/srv/env" ]; then
  echo "➡ 创建 /srv/env -> /srv/prod/env"
  rm -rf /srv/env || true
  ln -s /srv/prod/env /srv/env
fi

# ---------- 1. 构建静态文件 ----------
echo "➡ 使用外置前端代码目录：$FRONTEND_APP_DIR"
cd "$FRONTEND_APP_DIR"

echo "➡ 执行构建命令：$BUILD_CMD"
eval "$BUILD_CMD"

if [ ! -d "$BUILD_OUTPUT_DIR" ]; then
  echo "❌ 构建失败：OUT 目录不存在：$BUILD_OUTPUT_DIR"
  exit 1
fi

echo "✔ 静态构建完成，输出目录：$BUILD_OUTPUT_DIR"

# ---------- 2. 判断当前 PROD 指向 ----------
CURRENT_TARGET=""
if [ -L "$PROD_LINK" ]; then
  CURRENT_TARGET="$(readlink -f "$PROD_LINK")"
fi

echo "➡ 当前在线环境：${CURRENT_TARGET:-<未知>}"

if [[ "$CURRENT_TARGET" == "$BLUE_DIR" ]]; then
  TARGET_DIR="$GREEN_DIR"
  TARGET_NAME="green"
else
  TARGET_DIR="$BLUE_DIR"
  TARGET_NAME="blue"
fi

TARGET_WEB_DIR="$TARGET_DIR/$NGINX_ROOT_TARGET"

echo "➡ 本次将发布到：$TARGET_NAME 环境"
mkdir -p "$TARGET_WEB_DIR"

# ---------- 3. 同步静态文件 ----------
echo "➡ 同步静态文件到：$TARGET_WEB_DIR ..."
rsync -av --delete "$BUILD_OUTPUT_DIR"/ "$TARGET_WEB_DIR"/
echo "✔ 同步完成"

# ---------- 4. 切换 /srv/prod -> 新环境 ----------
echo "➡ 切换 /srv/prod -> $TARGET_DIR"
rm -f "$PROD_LINK"
ln -s "$TARGET_DIR" "$PROD_LINK"

# ---------- 5. Reload Nginx ----------
echo "➡ 检查 Nginx 配置 ..."
nginx -t

echo "➡ 重载 Nginx ..."
systemctl reload nginx

# ---------- 6. 健康检查 ----------
echo "➡ 健康检查：$HEALTH_URL"
CODE=$(curl -k -o /dev/null -s -w "%{http_code}" "$HEALTH_URL")

if [[ "$CODE" == "200" || "$CODE" == "301" || "$CODE" == "302" ]]; then
  echo "🎉 前端静态蓝绿发布成功！当前在线环境：$TARGET_NAME"
else
  echo "⚠ 发布完成，但健康检查返回 $CODE，请手动检查网页"
fi
