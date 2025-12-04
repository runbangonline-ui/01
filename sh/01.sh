#!/bin/bash
# ====================================================================
# RBJT Global — 01.sh v11 (阿里云级 Blue-Green 部署脚本)
# 模板层：/srv/srv （GitHub 同步区，不构建、不运行）
# 运行层：/srv      （Blue-Green 构建区 & 上线区）
# ====================================================================

set -euo pipefail

echo "============================================================"
echo "   RBJT Global — Blue-Green Deploy (01.sh v11)"
echo "============================================================"

# ------------------------------------------------------------
# 1. 检测模板根目录（GitHub 同步区：/srv/srv）
# ------------------------------------------------------------
detect_template_root() {
  if [ -d "/srv/srv/source" ] && [ -d "/srv/srv/nginx" ]; then
    echo "/srv/srv"
    return
  fi
  echo "❌ 模板层 /srv/srv 结构无效，请检查 GitHub 同步" >&2
  exit 1
}

TEMPLATE_ROOT=$(detect_template_root)

SOURCE_TEMPLATE="$TEMPLATE_ROOT/source"
NGINX_TEMPLATE="$TEMPLATE_ROOT/nginx"
BLUE_TEMPLATE="$TEMPLATE_ROOT/prod-blue"
GREEN_TEMPLATE="$TEMPLATE_ROOT/prod-green"

echo "➡ 模板层：$TEMPLATE_ROOT"
echo

# ------------------------------------------------------------
# 2. 定义运行层路径
# ------------------------------------------------------------
RUNTIME_ROOT="/srv"
BLUE="$RUNTIME_ROOT/prod-blue"
GREEN="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"

# ------------------------------------------------------------
# 3. 判断当前运行环境 /srv/prod 指向哪里
# ------------------------------------------------------------
CURRENT=""
if [[ -L "$PROD_LINK" ]]; then
  CURRENT="$(readlink -f "$PROD_LINK")"
fi

if [[ "$CURRENT" == "$BLUE" ]]; then
  TARGET="green"
elif [[ "$CURRENT" == "$GREEN" ]]; then
  TARGET="blue"
else
  TARGET="blue"  # 首次上线默认用 blue
fi

echo "➡ 当前 prod 指向：${CURRENT:-<无>}"
echo "➡ 本次发布目标环境：$TARGET"
echo

# ------------------------------------------------------------
# 4. 设置目标目录
# ------------------------------------------------------------
if [[ "$TARGET" == "blue" ]]; then
  TARGET_TEMPLATE="$BLUE_TEMPLATE"
  TARGET_ROOT="$BLUE"
else
  TARGET_TEMPLATE="$GREEN_TEMPLATE"
  TARGET_ROOT="$GREEN"
fi

# ------------------------------------------------------------
# 5. 清空目标运行层（阿里大厂标准：运行层永远保持可复现）
# ------------------------------------------------------------
echo "➡ 清理目标运行层：$TARGET_ROOT"
rm -rf "$TARGET_ROOT"
mkdir -p "$TARGET_ROOT"

# ------------------------------------------------------------
# 6. 同步模板 → 运行层
# ------------------------------------------------------------
echo "➡ 同步模板环境：$TARGET_TEMPLATE → $TARGET_ROOT"
rsync -av --delete "$TARGET_TEMPLATE"/ "$TARGET_ROOT"/

echo "➡ 拷贝源码以进行构建：$SOURCE_TEMPLATE → $TARGET_ROOT/source"
rsync -av --delete "$SOURCE_TEMPLATE"/ "$TARGET_ROOT/source"/

echo "✔ 模板层同步完成"
echo

# ------------------------------------------------------------
# 7. 构建前端（阿里推荐：纯静态导出）
# ------------------------------------------------------------
WEB_DIR="$TARGET_ROOT/source/apps/web"

if [ ! -d "$WEB_DIR" ]; then
  echo "❌ Web 前端目录缺失：$WEB_DIR"
  exit 1
fi

echo "➡ 开始构建前端（Next.js export）..."
cd "$WEB_DIR"

pnpm install --no-frozen-lockfile
pnpm build
pnpm export

OUT_DIR="$WEB_DIR/out"

if [ ! -d "$OUT_DIR" ]; then
  echo "❌ 构建失败：out/ 不存在"
  exit 1
fi

echo "✔ 前端构建成功：$OUT_DIR"
echo

# ------------------------------------------------------------
# 8. 部署静态文件（release/web）
# ------------------------------------------------------------
RELEASE_DIR="$TARGET_ROOT/release/web"

echo "➡ 清理旧静态文件：$RELEASE_DIR"
rm -rf "$RELEASE_DIR"
mkdir -p "$RELEASE_DIR"

echo "➡ 拷贝静态文件 → $RELEASE_DIR"
cp -R "$OUT_DIR"/ "$RELEASE_DIR"/

echo "✔ 静态文件已部署"
echo

# ------------------------------------------------------------
# 9. 写入版本号
# ------------------------------------------------------------
VERSION=$(date +"%Y%m%d-%H%M%S")
echo "{\"version\":\"$VERSION\", \"env\":\"$TARGET\"}" > "$TARGET_ROOT/current/version.json"

echo "✔ 版本号：$VERSION"
echo

# ------------------------------------------------------------
# 10. Blue-Green 切换：prod → prod-blue/prod-green
# ------------------------------------------------------------
echo "➡ 切换软链接 /srv/prod → $TARGET_ROOT"
rm -f "$PROD_LINK"
ln -s "$TARGET_ROOT" "$PROD_LINK"

echo "✔ 当前 prod 环境：$TARGET"
echo

# ------------------------------------------------------------
# 11. Nginx upstream-active.conf 更新（阿里同款）
# ------------------------------------------------------------
TARGET_UPSTREAM="$NGINX_TEMPLATE/upstream-$TARGET.conf"
ACTIVE_UPSTREAM="$NGINX_TEMPLATE/upstream-active.conf"

echo "➡ 切换 upstream-active.conf → upstream-$TARGET.conf"
ln -sf "$TARGET_UPSTREAM" "$ACTIVE_UPSTREAM"

echo "➡ 同步 nginx 模板 → /etc/nginx/"
cp "$NGINX_TEMPLATE/nginx.conf" /etc/nginx/nginx.conf
cp "$NGINX_TEMPLATE/mime.types" /etc/nginx/mime.types

rm -f /etc/nginx/conf.d/*.conf
cp "$NGINX_TEMPLATE/40-site-https.conf" /etc/nginx/conf.d/
cp "$NGINX_TEMPLATE/https-redirect.conf" /etc/nginx/conf.d/
cp "$NGINX_TEMPLATE/security.conf" /etc/nginx/conf.d/

echo "➡ Nginx 配置校验..."
nginx -t

echo "➡ 重载 Nginx..."
systemctl reload nginx

# ------------------------------------------------------------
# 12. 健康检查
# ------------------------------------------------------------
URL="https://rbjtglobal.com"

echo "➡ 健康检查：$URL"
CODE=$(curl -k -o /dev/null -s -w "%{http_code}" "$URL")

echo "============================================================"
if [[ "$CODE" == "200" || "$CODE" == "301" || "$CODE" == "302" ]]; then
  echo "🎉 部署成功！当前运行环境：$TARGET（HTTP $CODE）"
else
  echo "⚠ 部署完成，但健康检查失败：HTTP $CODE"
fi
echo "============================================================"

