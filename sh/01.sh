#!/bin/bash
# ============================================================
# RBJT Global — 01.sh v9 (模板层 → 构建层 Blue-Green 部署)
# 模板层：/srv/srv （GitHub 同步目录，不构建）
# 构建层：/srv     （构建 + 运行层）
# ============================================================

set -euo pipefail

echo "==============================================="
echo "   RBJT Global — Blue-Green Deploy (01.sh v9)"
echo "==============================================="

# ------------------------------------------------------------
# 1. 自动检测模板根目录（GitHub 目录 → VPS:/srv/srv）
# ------------------------------------------------------------
detect_template_root() {
  local script_dir repo_root
  script_dir=$(cd "$(dirname "$0")" && pwd)
  repo_root=$(cd "$script_dir/.." && pwd)

  # GitHub 仓库结构
  if [ -d "$repo_root/source" ] && [ -d "$repo_root/nginx" ]; then
    echo "$repo_root"
    return
  fi

  # VPS 同步结构
  if [ -d "/srv/srv/source" ] && [ -d "/srv/srv/nginx" ]; then
    echo "/srv/srv"
    return
  fi

  echo "❌ 无法定位模板根目录，必须包含 source 与 nginx" >&2
  exit 1
}

TEMPLATE_ROOT=$(detect_template_root)
echo "➡ 模板根目录：$TEMPLATE_ROOT"
echo

# ------------------------------------------------------------
# 2. 定义运行层路径（/srv）
# ------------------------------------------------------------
RUNTIME_ROOT="/srv"
RUNTIME_BLUE="$RUNTIME_ROOT/prod-blue"
RUNTIME_GREEN="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"

# 模板路径（/srv/srv）
SOURCE_TEMPLATE="$TEMPLATE_ROOT/source"
BLUE_TEMPLATE="$TEMPLATE_ROOT/prod-blue"
GREEN_TEMPLATE="$TEMPLATE_ROOT/prod-green"

# ------------------------------------------------------------
# 3. 选择目标环境
# ------------------------------------------------------------
CURRENT=""

if [[ -L "$PROD_LINK" ]]; then
  CURRENT="$(readlink -f "$PROD_LINK")"
fi

if [[ "$CURRENT" == "$RUNTIME_BLUE" ]]; then
  TARGET="green"
else
  TARGET="blue"
fi

TARGET_TEMPLATE="$TEMPLATE_ROOT/prod-$TARGET"
TARGET_RUNTIME="$RUNTIME_ROOT/prod-$TARGET"

echo "➡ 当前环境：${CURRENT:-<无>}"
echo "➡ 目标环境：$TARGET"
echo

# ------------------------------------------------------------
# 4. 清理并复制模板 → 运行层
# ------------------------------------------------------------
echo "➡ 重建运行环境：$TARGET_RUNTIME"
rm -rf "$TARGET_RUNTIME"
mkdir -p "$TARGET_RUNTIME"

echo "➡ 复制模板环境：$TARGET_TEMPLATE → $TARGET_RUNTIME"
rsync -av --delete "$TARGET_TEMPLATE"/ "$TARGET_RUNTIME"/

echo "➡ 复制源码用于构建：$SOURCE_TEMPLATE → $TARGET_RUNTIME/source"
rsync -av --delete "$SOURCE_TEMPLATE"/ "$TARGET_RUNTIME/source"/

echo "✔ 模板复制完成"
echo

# ------------------------------------------------------------
# 5. 构建前端（只能在运行层构建）
# ------------------------------------------------------------
WEB_DIR="$TARGET_RUNTIME/source/apps/web"

if [ ! -d "$WEB_DIR" ]; then
  echo "❌ 前端目录不存在：$WEB_DIR"
  exit 1
fi

echo "➡ 开始构建前端（Next.js）..."
cd "$WEB_DIR"

if command -v pnpm >/dev/null 2>&1; then
  echo "➡ 检测到 pnpm，使用 --no-frozen-lockfile 安装依赖 ..."
  pnpm install --no-frozen-lockfile
  pnpm build
  pnpm export
else
  echo "➡ 使用 npm 构建 ..."
  npm install
  npm run build
  npm run export
fi


OUT_DIR="$WEB_DIR/out"

if [ ! -d "$OUT_DIR" ]; then
  echo "❌ 构建失败：未生成 out/ 目录"
  exit 1
fi

echo "✔ 前端构建完成：$OUT_DIR"
echo

# ------------------------------------------------------------
# 6. 部署静态文件到 release/web
# ------------------------------------------------------------
RELEASE_DIR="$TARGET_RUNTIME/release/web"

echo "➡ 清理旧 release/web..."
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"

echo "➡ 拷贝新静态文件到 release/web..."
cp -R "$OUT_DIR"/ "$RELEASE_DIR"/

echo "✔ 静态资源已部署：$RELEASE_DIR"
echo

# ------------------------------------------------------------
# 7. 写入版本号
# ------------------------------------------------------------
VERSION=$(date +"%Y%m%d-%H%M%S")
echo "{\"version\":\"$VERSION\"}" > "$TARGET_RUNTIME/current/version.json"

echo "✔ 版本号：$VERSION"
echo

# ------------------------------------------------------------
# 8. 切换 /srv/prod → 当前目标环境
# ------------------------------------------------------------
echo "➡ 更新 /srv/prod → $TARGET_RUNTIME"
rm -f "$PROD_LINK"
ln -s "$TARGET_RUNTIME" "$PROD_LINK"

echo "✔ /srv/prod 已切换"
echo

# ------------------------------------------------------------
# 9. 重新加载 Nginx Upstream
# ------------------------------------------------------------
ACTIVE_UPSTREAM="$TEMPLATE_ROOT/nginx/upstream-active.conf"
TARGET_UPSTREAM="$TEMPLATE_ROOT/nginx/upstream-$TARGET.conf"

echo "➡ 切换 upstream-active.conf → upstream-$TARGET.conf"
ln -sf "$TARGET_UPSTREAM" "$ACTIVE_UPSTREAM"

echo "➡ 重载 Nginx ..."
nginx -t
systemctl reload nginx

echo "✔ Nginx 已重载"
echo

# ------------------------------------------------------------
# 10. 完成
# ------------------------------------------------------------
echo "==============================================="
echo "  🎉 部署完成 → 当前运行环境：$TARGET"
echo "==============================================="
