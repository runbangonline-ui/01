#!/bin/bash
# ============================================================
# RBJT Global — 01.sh v10 (阿里云标准｜纯静态 Blue-Green)
# 模板层：/srv/srv （不可构建）
# 构建层：/srv     （构建 + 运行层）
# ============================================================

set -euo pipefail

echo "==============================================="
echo "   RBJT Global — Blue-Green Deploy (v10)"
echo "==============================================="

# ------------------------------------------------------------
# 1. 自动定位模板层（/srv/srv）
# ------------------------------------------------------------
detect_template_root() {
  if [[ -d "/srv/srv/source" && -d "/srv/srv/nginx" ]]; then
    echo "/srv/srv"
    return
  fi

  echo "❌ 模板层不存在：/srv/srv"
  exit 1
}

TEMPLATE_ROOT=$(detect_template_root)
echo "➡ 模板层：$TEMPLATE_ROOT"

SOURCE_TEMPLATE="$TEMPLATE_ROOT/source"
BLUE_TEMPLATE="$TEMPLATE_ROOT/prod-blue"
GREEN_TEMPLATE="$TEMPLATE_ROOT/prod-green"

# ------------------------------------------------------------
# 2. 定义运行层（/srv）
# ------------------------------------------------------------
RUNTIME_ROOT="/srv"
BLUE="$RUNTIME_ROOT/prod-blue"
GREEN="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"

# ------------------------------------------------------------
# 3. 自动确定构建目标（Blue 或 Green）
# ------------------------------------------------------------
CURRENT=""

if [[ -L "$PROD_LINK" ]]; then
  CURRENT=$(readlink -f "$PROD_LINK")
fi

if [[ "$CURRENT" == "$BLUE" ]]; then
  TARGET="green"
else
  TARGET="blue"
fi

TARGET_RUNTIME="$RUNTIME_ROOT/prod-$TARGET"
TARGET_TEMPLATE="$TEMPLATE_ROOT/prod-$TARGET"

echo "➡ 当前环境：${CURRENT:-<无>}"
echo "➡ 本次构建目标：$TARGET"
echo

# ------------------------------------------------------------
# 4. 同步模板层 → 构建层（阿里云标准）
# ------------------------------------------------------------
echo "➡ 重建运行层目录：$TARGET_RUNTIME"
rm -rf "$TARGET_RUNTIME"
mkdir -p "$TARGET_RUNTIME"

echo "➡ 同步模板 → $TARGET_RUNTIME"
rsync -av --delete "$TARGET_TEMPLATE"/ "$TARGET_RUNTIME"/

echo "➡ 复制 source/ → $TARGET_RUNTIME/source"
rsync -av --delete "$SOURCE_TEMPLATE"/ "$TARGET_RUNTIME/source"/

echo "✔ 模板同步完成"
echo

# ------------------------------------------------------------
# 5. 构建前端（Next.js Export）
# ------------------------------------------------------------
WEB_DIR="$TARGET_RUNTIME/source/apps/web"
OUT_DIR="$WEB_DIR/out"

if [[ ! -d "$WEB_DIR" ]]; then
  echo "❌ 前端目录不存在：$WEB_DIR"
  exit 1
fi

echo "➡ 构建前端（Next.js Export）..."
cd "$WEB_DIR"

if command -v pnpm >/dev/null 2>&1; then
  pnpm install --no-frozen-lockfile
  pnpm build
  pnpm export
else
  npm install
  npm run build
  npm run export
fi

if [[ ! -d "$OUT_DIR" ]]; then
  echo "❌ 构建失败：out/ 不存在"
  exit 1
fi

echo "✔ 构建成功：$OUT_DIR"
echo

# ------------------------------------------------------------
# 6. 发布静态文件（release/web）
# ------------------------------------------------------------
RELEASE_DIR="$TARGET_RUNTIME/release/web"

echo "➡ 发布静态文件 → $RELEASE_DIR"
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"
cp -R "$OUT_DIR"/ "$RELEASE_DIR"/

echo "✔ 已发布：$RELEASE_DIR"
echo

# ------------------------------------------------------------
# 7. 写入版本号
# ------------------------------------------------------------
VERSION=$(date +"%Y%m%d-%H%M%S")
echo "{\"version\":\"$VERSION\"}" > "$TARGET_RUNTIME/current_version.json"
echo "✔ 版本号：$VERSION"
echo

# ------------------------------------------------------------
# 8. 切换软链接 /srv/prod
# ------------------------------------------------------------
echo "➡ 更新 /srv/prod → $TARGET_RUNTIME"
ln -sfn "$TARGET_RUNTIME" "$PROD_LINK"
echo "✔ 当前 prod → $(readlink -f /srv/prod)"
echo

# ------------------------------------------------------------
# 9. 重载 Nginx
# ------------------------------------------------------------
NGX="/etc/nginx"

echo "➡ 同步 nginx 模板 → /etc/nginx"
cp -f "$TEMPLATE_ROOT/nginx/nginx.conf" "$NGX/nginx.conf"
cp -f "$TEMPLATE_ROOT/nginx/mime.types" "$NGX/mime.types"

rm -f "$NGX/conf.d/"*.conf
cp -f "$TEMPLATE_ROOT/nginx/https-redirect.conf" "$NGX/conf.d/"
cp -f "$TEMPLATE_ROOT/nginx/40-site-https.conf" "$NGX/conf.d/"
cp -f "$TEMPLATE_ROOT/nginx/security.conf" "$NGX/conf.d/" 2>/dev/null || true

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
