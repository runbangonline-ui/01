#!/bin/bash
# RBJT Global — 一键上线（Blue-Green + Nginx + 前端静态发布）
set -euo pipefail

echo "==========================================="
echo "   RBJT Global — 一键上线（Blue-Green）"
echo "==========================================="

# 源头目录：/srv/srv
BASE_DIR=$(cd "$(dirname "$0")/.." && pwd)
SRC="$BASE_DIR"

# 运行层目录：/srv
RUNTIME_ROOT="/srv"
PROD_BLUE="$RUNTIME_ROOT/prod-blue"
PROD_GREEN="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"

# Nginx 系统目录
NGX_SYS="/etc/nginx"
NGX_CONF_D="$NGX_SYS/conf.d"
NGX_SNIPPETS="$NGX_SYS/snippets"

# 源代码：外置代码目录（你现在实际用的）
FRONTEND_APP_DIR="$SRC/source/frontend/apps/web"
BUILD_OUTPUT_DIR="$FRONTEND_APP_DIR/out"

# env 模板源（Git 仓库里的 env）
ENV_TEMPLATE_DIR="$SRC/env"

# Nginx 根目录（已用软连指向 /srv/srv/nginx）
NGX_SRC_DIR="$SRC/nginx"

HEALTH_URL="https://rbjtglobal.com"

echo "➡ 源码目录: $SRC"
echo "➡ 前端应用目录: $FRONTEND_APP_DIR"
echo "➡ Nginx 源目录: $NGX_SRC_DIR"
echo

# 0) 确保基础目录存在
echo "➡ 准备 /srv 下的运行目录结构 ..."
mkdir -p "$PROD_BLUE/release/web" "$PROD_GREEN/release/web"
mkdir -p "$PROD_BLUE/env" "$PROD_GREEN/env"
mkdir -p "$PROD_BLUE/current" "$PROD_GREEN/current"
mkdir -p "$RUNTIME_ROOT/sh"

# 兼容历史脚本：/srv/env 指向 /srv/srv/env
if [ ! -L "$RUNTIME_ROOT/env" ]; then
  echo "➡ 创建软链接：/srv/env -> $ENV_TEMPLATE_DIR"
  rm -rf "$RUNTIME_ROOT/env" || true
  ln -s "$ENV_TEMPLATE_DIR" "$RUNTIME_ROOT/env"
fi

echo "✔ 运行目录结构就绪"
echo

# 1) 构建前端静态文件（使用 /srv/srv/source/frontend/apps/web）
echo "➡ 使用外置源码构建前端（Next.js 静态导出）..."
if [ ! -d "$FRONTEND_APP_DIR" ]; then
  echo "❌ 找不到前端应用目录：$FRONTEND_APP_DIR"
  exit 1
fi

cd "$FRONTEND_APP_DIR"

if command -v pnpm >/dev/null 2>&1; then
  echo "➡ 检测到 pnpm，使用 pnpm 构建 ..."
  pnpm install
  pnpm run build:static
else
  echo "⚠ 未检测到 pnpm，将尝试使用 npm 构建 ..."
  npm install
  npm run build:static
fi

if [ ! -d "$BUILD_OUTPUT_DIR" ]; then
  echo "❌ 构建失败：未找到导出目录：$BUILD_OUTPUT_DIR"
  exit 1
fi

echo "✔ 前端静态构建完成，输出目录：$BUILD_OUTPUT_DIR"
echo

# 2) 同步 env 到 prod-blue & prod-green
if [ -d "$ENV_TEMPLATE_DIR" ]; then
  echo "➡ 同步 env 模板到 prod-blue & prod-green ..."
  rsync -av --delete "$ENV_TEMPLATE_DIR"/ "$PROD_BLUE/env"/
  rsync -av --delete "$ENV_TEMPLATE_DIR"/ "$PROD_GREEN/env"/
  echo "✔ env 已同步"
else
  echo "⚠ 未找到 env 模板目录：$ENV_TEMPLATE_DIR，跳过 env 同步"
fi
echo

# 3) 选择本次要发布的目标环境（蓝/绿互切）
CURRENT_TARGET=""
if [ -L "$PROD_LINK" ]; then
  CURRENT_TARGET="$(readlink -f "$PROD_LINK")"
fi

echo "➡ 当前 /srv/prod 指向：${CURRENT_TARGET:-<未设置>}"

TARGET_ENV_DIR=""
TARGET_ENV_NAME=""

if [[ "$CURRENT_TARGET" == "$PROD_BLUE" ]]; then
  TARGET_ENV_DIR="$PROD_GREEN"
  TARGET_ENV_NAME="GREEN"
else
  # 默认第一次发布或当前是 GREEN 时，都发布到 BLUE
  TARGET_ENV_DIR="$PROD_BLUE"
  TARGET_ENV_NAME="BLUE"
fi

TARGET_WEB_DIR="$TARGET_ENV_DIR/release/web"
TARGET_CURRENT_DIR="$TARGET_ENV_DIR/current"

echo "➡ 本次将发布到环境：$TARGET_ENV_NAME ($TARGET_ENV_DIR)"
mkdir -p "$TARGET_WEB_DIR" "$TARGET_CURRENT_DIR"
echo

# 4) 同步静态产物到目标环境的 release/web
echo "➡ 同步静态前端文件到：$TARGET_WEB_DIR ..."
rsync -av --delete "$BUILD_OUTPUT_DIR"/ "$TARGET_WEB_DIR"/
echo "✔ 静态前端同步完成"
echo

# 5) 写入版本号（蓝 & 绿 都写同一版本号，方便回溯）
VERSION=$(date +"%Y%m%d-%H%M%S")
echo "➡ 写入版本号：$VERSION"
echo "{\"version\":\"$VERSION\"}" > "$PROD_BLUE/current/version.json"
echo "{\"version\":\"$VERSION\"}" > "$PROD_GREEN/current/version.json"
echo "✔ 版本号已写入：$VERSION"
echo

# 6) 覆盖系统 Nginx 配置（从 /srv/srv/nginx → /etc/nginx）
echo "➡ 覆盖系统 nginx 配置 ..."
if [ ! -d "$NGX_SRC_DIR" ]; then
  echo "❌ 未找到 nginx 配置源目录：$NGX_SRC_DIR"
  exit 1
fi

# 主配置 & mime.types
cp -f "$NGX_SRC_DIR/nginx.conf" "$NGX_SYS/nginx.conf"
cp -f "$NGX_SRC_DIR/mime.types" "$NGX_SYS/mime.types"

# conf.d 目录：清空后只放我们控制的站点配置
echo "➡ 覆盖 /etc/nginx/conf.d ..."
mkdir -p "$NGX_CONF_D"
rm -f "$NGX_CONF_D"/*.conf || true

# 你当前仓库里的关键 conf 文件（根据实际情况调整）
# 如果以后只想用 40-site-https.conf + https-redirect.conf，就按下面来：
[ -f "$NGX_SRC_DIR/https-redirect.conf" ] && cp -f "$NGX_SRC_DIR/https-redirect.conf" "$NGX_CONF_D/https-redirect.conf"
[ -f "$NGX_SRC_DIR/40-site-https.conf" ] && cp -f "$NGX_SRC_DIR/40-site-https.conf" "$NGX_CONF_D/40-site-https.conf"
# 如需保留 site.conf，也可以一起复制：
[ -f "$NGX_SRC_DIR/site.conf" ] && cp -f "$NGX_SRC_DIR/site.conf" "$NGX_CONF_D/site.conf"

# snippets/web.conf（如果 nginx.conf 里有 include）
mkdir -p "$NGX_SNIPPETS"
if [ -f "$NGX_SRC_DIR/web.conf" ]; then
  cp -f "$NGX_SRC_DIR/web.conf" "$NGX_SNIPPETS/web.conf"
fi

echo "✔ Nginx 文件已同步到 /etc/nginx"
echo

# 7) 切换 /srv/prod → 目标环境（蓝/绿）
echo "➡ 切换 /srv/prod -> $TARGET_ENV_DIR"
ln -sfn "$TARGET_ENV_DIR" "$PROD_LINK"
ls -lah "$PROD_LINK"
echo

# 8) 测试并重启 Nginx
echo "➡ 测试 nginx 配置 ..."
nginx -t

echo "➡ 重启 nginx ..."
systemctl restart nginx

# 9) 简单健康检查
echo "➡ 健康检查：$HEALTH_URL"
HTTP_CODE=$(curl -k -o /dev/null -s -w "%{http_code}" "$HEALTH_URL" || true)

echo "==========================================="
if [[ "$HTTP_CODE" == "200" || "$HTTP_CODE" == "301" || "$HTTP_CODE" == "302" ]]; then
  echo "🎉 部署成功！当前使用：$TARGET_ENV_NAME    (HTTP $HTTP_CODE)"
else
  echo "⚠ 部署完成，但健康检查返回：HTTP $HTTP_CODE"
  echo "  请手动在浏览器中打开 $HEALTH_URL 检查页面。"
fi
echo "==========================================="
