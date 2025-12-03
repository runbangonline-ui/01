#!/usr/bin/env bash
# RBJT Global — 前端蓝绿静态发布脚本（源头在 /srv/srv）
# 用法：
#   cd /srv
#   bash /srv/srv/sh/deploy_web.sh
#
# 功能：
#   1) 使用 /srv/srv/source/frontend/apps/web 代码构建静态站点
#   2) 自动选择 blue/green 中“未在线”的那个环境作为发布目标
#   3) 将静态文件同步到 /srv/prod-*/release/web
#   4) 同步 env 到目标环境 env/
#   5) 切换 /srv/prod 软链接
#   6) 重载 nginx

set -euo pipefail

echo "=============================================="
echo "   RBJT Global — 前端蓝绿静态发布（/srv/srv 版）"
echo "=============================================="

# ==================== 源代码 & 版本信息 ====================
REPO_ROOT="/srv/srv"
FRONTEND_APP_DIR="$REPO_ROOT/source/frontend/apps/web"
BUILD_CMD="pnpm install && pnpm run build:static"
BUILD_OUTPUT_DIR="$FRONTEND_APP_DIR/out"

# ==================== 运行层目录 ====================
RUNTIME_ROOT="/srv"
BLUE_DIR="$RUNTIME_ROOT/prod-blue"
GREEN_DIR="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"

TARGET_SUBDIR="release/web"        # 环境内静态文件目录
ENV_TEMPLATE_DIR="$REPO_ROOT/env"  # env 模板源头
HEALTH_URL="https://rbjtglobal.com"

# ---------- 0. 基础检查 ----------
if [ ! -d "$FRONTEND_APP_DIR" ]; then
  echo "❌ 找不到前端应用目录：$FRONTEND_APP_DIR"
  exit 1
fi

mkdir -p "$BLUE_DIR/$TARGET_SUBDIR" "$GREEN_DIR/$TARGET_SUBDIR"

# 兼容旧脚本习惯：/srv/env -> /srv/srv/env
if [ ! -L "$RUNTIME_ROOT/env" ]; then
  echo "➡ 创建 /srv/env -> /srv/srv/env 软链接（统一 env 源头）..."
  rm -rf "$RUNTIME_ROOT/env" || true
  ln -s "$ENV_TEMPLATE_DIR" "$RUNTIME_ROOT/env"
fi

# ---------- 1. 构建静态站点 ----------
echo "➡ 使用源码目录：$FRONTEND_APP_DIR"
cd "$FRONTEND_APP_DIR"

echo "➡ 执行构建命令：$BUILD_CMD"
eval "$BUILD_CMD"

if [ ! -d "$BUILD_OUTPUT_DIR" ]; then
  echo "❌ 构建失败：未找到导出目录：$BUILD_OUTPUT_DIR"
  exit 1
fi

echo "✔ 静态构建完成，输出目录：$BUILD_OUTPUT_DIR"

# ---------- 2. 判断当前在线环境 ----------
CURRENT_TARGET=""
if [ -L "$PROD_LINK" ]; then
  CURRENT_TARGET="$(readlink -f "$PROD_LINK")"
fi

echo "➡ 当前 /srv/prod 指向：${CURRENT_TARGET:-<未设置>}"

TARGET_ENV_DIR=""
TARGET_ENV_NAME=""

if [[ "$CURRENT_TARGET" == "$BLUE_DIR" ]]; then
  TARGET_ENV_DIR="$GREEN_DIR"
  TARGET_ENV_NAME="green"
else
  # 包括：指向 green 或第一次部署（未指向），都发布到 blue
  TARGET_ENV_DIR="$BLUE_DIR"
  TARGET_ENV_NAME="blue"
fi

TARGET_WEB_DIR="$TARGET_ENV_DIR/$TARGET_SUBDIR"
TARGET_ENV_ENV_DIR="$TARGET_ENV_DIR/env"

echo "➡ 本次发布目标环境：$TARGET_ENV_NAME ($TARGET_ENV_DIR)"

# ---------- 3. 同步 env ----------
if [ -d "$ENV_TEMPLATE_DIR" ]; then
  echo "➡ 同步 env：$ENV_TEMPLATE_DIR -> $TARGET_ENV_ENV_DIR ..."
  mkdir -p "$TARGET_ENV_ENV_DIR"
  rsync -av --delete "$ENV_TEMPLATE_DIR"/ "$TARGET_ENV_ENV_DIR"/
  echo "✔ env 同步完成"
else
  echo "⚠ 未找到 env 模板目录：$ENV_TEMPLATE_DIR，跳过 env 同步"
fi

# ---------- 4. 同步静态文件 ----------
echo "➡ 同步静态文件到：$TARGET_WEB_DIR ..."
rsync -av --delete "$BUILD_OUTPUT_DIR"/ "$TARGET_WEB_DIR"/
echo "✔ 静态文件同步完成"

# ---------- 5. 切换 /srv/prod -> 新环境 ----------
echo "➡ 切换 /srv/prod -> $TARGET_ENV_DIR"
rm -f "$PROD_LINK"
ln -s "$TARGET_ENV_DIR" "$PROD_LINK"
ls -lah "$PROD_LINK"

# ---------- 6. 重载 Nginx ----------
echo "➡ 检查 Nginx 配置 ..."
nginx -t

echo "➡ 重载 Nginx ..."
systemctl reload nginx

# ---------- 7. 健康检查 ----------
echo "➡ 健康检查：$HEALTH_URL"
HTTP_CODE=$(curl -k -o /dev/null -s -w "%{http_code}" "$HEALTH_URL" || true)

if [[ "$HTTP_CODE" == "200" || "$HTTP_CODE" == "301" || "$HTTP_CODE" == "302" ]]; then
  echo "🎉 前端蓝绿发布成功！当前在线环境：$TARGET_ENV_NAME (HTTP $HTTP_CODE)"
else
  echo "⚠ 发布完成，但健康检查返回 HTTP $HTTP_CODE，请手动在浏览器确认页面是否正常。"
fi
