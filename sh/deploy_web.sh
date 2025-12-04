#!/usr/bin/env bash
# RBJT Global — 前端蓝绿静态发布脚本（以 GitHub 目录结构为模板）
# 用法：
#   cd /srv
#   bash /srv/srv/sh/deploy_web.sh
#
# 功能：
#   1) 使用模板仓库 source/apps/web 构建静态站点
#   2) 自动选择 blue/green 中“未在线”的那个环境作为发布目标
#   3) 将静态文件同步到 /srv/prod-*/release/web
#   4) 同步 env/compose/conf 模板到目标环境
#   5) 切换 /srv/prod 软链接
#   6) 重载 nginx

set -euo pipefail

echo "=============================================="
echo "   RBJT Global — 前端蓝绿静态发布（模板版）"
echo "=============================================="

detect_template_root() {
  local script_dir repo_root
  script_dir=$(cd "$(dirname "$0")" && pwd)
  repo_root=$(cd "$script_dir/.." && pwd)

  if [ -d "$repo_root/source" ] && [ -d "$repo_root/nginx" ]; then
    echo "$repo_root"
    return
  fi

  if [ -d "/srv/srv/source" ] && [ -d "/srv/srv/nginx" ]; then
    echo "/srv/srv"
    return
  fi

  echo "❌ 无法定位模板根目录（需要包含 source 与 nginx）" >&2
  exit 1
}

# ==================== 模板 & 运行层路径 ====================
TEMPLATE_ROOT=$(detect_template_root)
WEB_APP_DIR="$TEMPLATE_ROOT/source/apps/web"
BUILD_OUTPUT_DIR="$WEB_APP_DIR/out"

RUNTIME_ROOT="/srv"
BLUE_DIR="$RUNTIME_ROOT/prod-blue"
GREEN_DIR="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"

TARGET_SUBDIR="release/web"        # 环境内静态文件目录
ENV_TEMPLATE_DIR="$TEMPLATE_ROOT/env"  # env 模板源头
BLUE_TEMPLATE="$TEMPLATE_ROOT/prod-blue"
GREEN_TEMPLATE="$TEMPLATE_ROOT/prod-green"
HEALTH_URL="https://rbjtglobal.com"

sync_template_dir() {
  local template_dir="$1"
  local runtime_dir="$2"
  local label="$3"

  if [ -d "$template_dir" ]; then
    echo "➡ 同步 $label ($template_dir -> $runtime_dir) ..."
    mkdir -p "$runtime_dir"
    rsync -av --delete "$template_dir"/ "$runtime_dir"/
  else
    echo "⚠ 跳过 $label：未找到模板目录 $template_dir"
  fi
}

# ---------- 0. 基础检查 & 同步模板 ----------
if [ ! -d "$WEB_APP_DIR" ]; then
  echo "❌ 找不到前端应用目录：$WEB_APP_DIR"
  exit 1
fi

mkdir -p "$BLUE_DIR/$TARGET_SUBDIR" "$GREEN_DIR/$TARGET_SUBDIR"
mkdir -p "$BLUE_DIR/conf" "$GREEN_DIR/conf"
mkdir -p "$BLUE_DIR/compose" "$GREEN_DIR/compose"

sync_template_dir "$ENV_TEMPLATE_DIR" "$BLUE_DIR/env" "prod-blue env"
sync_template_dir "$ENV_TEMPLATE_DIR" "$GREEN_DIR/env" "prod-green env"

sync_template_dir "$BLUE_TEMPLATE/compose" "$BLUE_DIR/compose" "prod-blue compose"
sync_template_dir "$BLUE_TEMPLATE/conf" "$BLUE_DIR/conf" "prod-blue conf"
sync_template_dir "$GREEN_TEMPLATE/compose" "$GREEN_DIR/compose" "prod-green compose"
sync_template_dir "$GREEN_TEMPLATE/conf" "$GREEN_DIR/conf" "prod-green conf"

# ---------- 1. 构建静态站点 ----------
echo "➡ 使用源码目录：$WEB_APP_DIR"
cd "$WEB_APP_DIR"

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
echo "➡ 同步静态文件软链接到蓝绿环境 ..."
ln -sfn "$BUILD_OUTPUT_DIR" "$BLUE_DIR/$TARGET_SUBDIR"
ln -sfn "$BUILD_OUTPUT_DIR" "$GREEN_DIR/$TARGET_SUBDIR"
echo "✔ release/web 已指向：$BUILD_OUTPUT_DIR"

# ---------- 5. 切换 /srv/prod -> 新环境 ----------
echo "➡ 切换 /srv/prod -> $TARGET_ENV_DIR"
ln -sfn "$TARGET_ENV_DIR" "$PROD_LINK"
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
