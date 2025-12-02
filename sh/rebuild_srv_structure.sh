#!/usr/bin/env bash
set -e

echo "==============================================="
echo " RBJT Global • Rebuild /srv Directory Structure "
echo "==============================================="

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

mkdir -p /srv/prod-blue/release/web
mkdir -p /srv/prod-blue/compose
mkdir -p /srv/prod-blue/logs
mkdir -p /srv/prod-blue/health

mkdir -p /srv/prod-green/release/web
mkdir -p /srv/prod-green/compose
mkdir -p /srv/prod-green/logs
mkdir -p /srv/prod-green/health

# 软链接：prod → prod-blue
ln -sfn /srv/prod-blue /srv/prod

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
if [ -d "$BACKUP_DIR/prod-blue/release/web" ]; then
  cp -a "$BACKUP_DIR/prod-blue/release/web/." /srv/prod-blue/release/web/
fi

if [ -d "$BACKUP_DIR/prod-green/release/web" ]; then
  cp -a "$BACKUP_DIR/prod-green/release/web/." /srv/prod-green/release/web/
fi

echo "==============================================="
echo " /srv successfully rebuilt based on new model! "
echo "==============================================="
