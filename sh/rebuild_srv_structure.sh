#!/usr/bin/env bash
set -e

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

echo "==============================================="
echo " RBJT Global • Rebuild /srv Directory Structure "
echo "==============================================="

TEMPLATE_ROOT=$(detect_template_root)
WEB_APP="$TEMPLATE_ROOT/source/apps/web"
WEB_OUT="$WEB_APP/out"

# 1) 备份现有 /srv
BACKUP_DIR="/srv_backup_$(date +%Y%m%d_%H%M%S)"
echo "→ Backup current /srv → $BACKUP_DIR"
cp -a /srv "$BACKUP_DIR"

# 2) 清空 /srv（仅删除其中内容，不删除 /srv 本身）
echo "→ Cleaning /srv ..."
rm -rf /srv/*

# 3) 按你新设计重建 /srv 结构
echo "→ Creating new /srv structure ..."

mkdir -p /srv/env/prod
mkdir -p /srv/env/prod-blue
mkdir -p /srv/env/prod-green

mkdir -p /srv/prod-blue/release
mkdir -p /srv/prod-blue/compose
mkdir -p /srv/prod-blue/logs
mkdir -p /srv/prod-blue/health

mkdir -p /srv/prod-green/release
mkdir -p /srv/prod-green/compose
mkdir -p /srv/prod-green/logs
mkdir -p /srv/prod-green/health

# 软链接：prod → prod-blue
ln -sfn /srv/prod-blue /srv/prod
ln -sfn "$WEB_APP" /srv/prod/web

mkdir -p /srv/services/user-service
mkdir -p /srv/services/product-service
mkdir -p /srv/services/order-service
mkdir -p /srv/services/payment-service
mkdir -p /srv/services/shipping-service
mkdir -p /srv/services/notification-service
mkdir -p /srv/services/search-service
mkdir -p /srv/services/gateway
mkdir -p /srv/services/bff

mkdir -p /srv/images
mkdir -p /srv/nginx
mkdir -p /srv/logs
mkdir -p /srv/tmp
mkdir -p /srv/sh

echo "→ New /srv structure created."

# 4) 恢复 nginx.conf（如果存在）
if [ -f "$BACKUP_DIR/nginx/nginx.conf" ]; then
  echo "→ Restoring nginx.conf ..."
  cp "$BACKUP_DIR/nginx/nginx.conf" /srv/nginx/
fi

# 5) 恢复前端产物（如果存在）
mkdir -p "$WEB_OUT"
ln -sfn "$WEB_OUT" /srv/prod-blue/release/web
ln -sfn "$WEB_OUT" /srv/prod-green/release/web

if [ -d "$BACKUP_DIR/prod-blue/release/web" ]; then
  cp -a "$BACKUP_DIR/prod-blue/release/web/." "$WEB_OUT/"
fi

if [ -d "$BACKUP_DIR/prod-green/release/web" ]; then
  cp -a "$BACKUP_DIR/prod-green/release/web/." "$WEB_OUT/"
fi

echo "==============================================="
echo " /srv successfully rebuilt based on new model! "
echo "==============================================="
