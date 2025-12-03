#!/usr/bin/env bash
# RBJT Global — 前端蓝绿静态发布脚本
# 用法：在 VPS 上执行：
#   cd /srv
#   bash /srv/sh/deploy_web.sh
#
# 逻辑：
# 1. 从 /srv/release/source/frontend/apps/web 构建静态站点（Next.js）
# 2. 自动识别当前 prod 指向 blue 还是 green
# 3. 把新版本发布到“另一个”环境的 release/web
# 4. 切换 /srv/prod -> 新环境
# 5. 做一次简单健康检查

set -euo pipefail

# ============ 可按需调整的变量 ============
FRONTEND_APP_DIR="/srv/release/source/frontend/apps/web"
BUILD_CMD="pnpm install && pnpm run build:static"
BUILD_OUTPUT_DIR="$FRONTEND_APP_DIR/out"     # Next 静态导出目录

BLUE_DIR="/srv/prod-blue"
GREEN_DIR="/srv/prod-green"
PROD_LINK="/srv/prod"

NGINX_ROOT_TARGET="release/web"              # 环境内的静态目录相对路径
HEALTH_URL="https://rbjtglobal.com"
# ==========================================

echo "==========================================="
echo "  RBJT Global — 前端蓝绿静态发布"
echo "==========================================="

# 0. 确保 /srv/env 软链接存在（兼容你之前脚本的习惯）
if [ ! -L "/srv/env" ]; then
  echo "➡ 创建 /srv/env -> /srv/prod/env 软链接（兼容旧脚本）..."
  rm -rf /srv/env || true
  ln -s /srv/prod/env /srv/env
fi

# 1. 构建静态文件
echo "➡ 进入前端项目目录：$FRONTEND_APP_DIR"
cd "$FRONTEND_APP_DIR"

echo "➡ 执行静态构建命令：$BUILD_CMD"
eval "$BUILD_CMD"

if [ ! -d "$BUILD_OUTPUT_DIR" ]; then
  echo "❌ 构建失败：找不到导出目录 $BUILD_OUTPUT_DIR"
  exit 1
fi

echo "✔ 前端静态构建完成，输出目录：$BUILD_OUTPUT_DIR"

# 2. 识别当前 prod 指向哪个环境
CURRENT_TARGET=""
if [ -L "$PROD_LINK" ]; then
  CURRENT_TARGET="$(readlink -f "$PROD_LINK")"
fi

echo "➡ 当前 prod 指向：${CURRENT_TARGET:-<未设置>}"

TARGET_ENV_DIR=""
TARGET_ENV_NAME=""

if [[ "$CURRENT_TARGET" == "$BLUE_DIR" ]]; then
  TARGET_ENV_DIR="$GREEN_DIR"
  TARGET_ENV_NAME="green"
elif [[ "$CURRENT_TARGET" == "$GREEN_DIR" ]]; then
  TARGET_ENV_DIR="$BLUE_DIR"
  TARGET_ENV_NAME="blue"
else
  # 第一次部署或异常时，默认把 blue 当作新环境
  TARGET_ENV_DIR="$BLUE_DIR"
  TARGET_ENV_NAME="blue"
fi

echo "➡ 本次将发布到环境：$TARGET_ENV_NAME ($TARGET_ENV_DIR)"

TARGET_WEB_DIR="$TARGET_ENV_DIR/$NGINX_ROOT_TARGET"
mkdir -p "$TARGET_WEB_DIR"

# 3. 使用 rsync 把新版本同步到目标环境
echo "➡ 同步静态文件到 $TARGET_WEB_DIR ..."
rsync -av --delete "$BUILD_OUTPUT_DIR"/ "$TARGET_WEB_DIR"/

echo "✔ 静态文件同步完成"

# 4. 切换 /srv/prod 软链接
echo "➡ 切换 /srv/prod -> $TARGET_ENV_DIR"
rm -f "$PROD_LINK"
ln -s "$TARGET_ENV_DIR" "$PROD_LINK"

ls -lah "$PROD_LINK"

# 5. 重载 Nginx
echo "➡ 测试 Nginx 配置 ..."
nginx -t

echo "➡ 重载 Nginx ..."
systemctl reload nginx

# 6. 简单健康检查
echo "➡ 健康检查：$HEALTH_URL"
HTTP_CODE=$(curl -k -o /dev/null -s -w "%{http_code}" "$HEALTH_URL" || true)

if [[ "$HTTP_CODE" == "200" || "$HTTP_CODE" == "301" || "$HTTP_CODE" == "302" ]]; then
  echo "🎉 部署成功！当前在线环境：$TARGET_ENV_NAME"
  exit 0
else
  echo "⚠ 前端已切换为 $TARGET_ENV_NAME，但健康检查返回 HTTP $HTTP_CODE"
  echo "  请手动在浏览器里访问检查页面。"
  exit 0
fi
