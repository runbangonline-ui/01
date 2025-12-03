#!/bin/bash
set -e

echo "==========================================="
echo "   RBJT Global — 一键上线（Blue-Green）"
echo "==========================================="

BASE_DIR=$(cd "$(dirname "$0")/.." && pwd)
SRC="$BASE_DIR"

PROD_BLUE="/srv/prod-blue"
PROD_GREEN="/srv/prod-green"
PROD_LINK="/srv/prod"

NGX_SYS="/etc/nginx"
NGX_CONF_D="/etc/nginx/conf.d"
NGX_SNIPPETS="/etc/nginx/snippets"

echo "➡ 准备目录结构 ..."
mkdir -p "$PROD_BLUE/release/web" "$PROD_GREEN/release/web"
mkdir -p "$PROD_BLUE/env" "$PROD_GREEN/env"
mkdir -p "$PROD_BLUE/current" "$PROD_GREEN/current"

echo "➡ 同步静态产物与 env 到 prod-blue & prod-green ..."
rsync -av --delete "$SRC/prod-blue/release/web/" "$PROD_BLUE/release/web/"
rsync -av --delete "$SRC/prod-green/release/web/" "$PROD_GREEN/release/web/"
rsync -av --delete "$SRC/env/" "$PROD_BLUE/env/"
rsync -av --delete "$SRC/env/" "$PROD_GREEN/env/"

echo "✔ 代码 & env 已同步"

# 写入版本号
VERSION=$(date +"%Y%m%d-%H%M%S")
echo "{\"version\":\"$VERSION\"}" > "$PROD_BLUE/current/version.json"
echo "{\"version\":\"$VERSION\"}" > "$PROD_GREEN/current/version.json"
echo "✔ 版本号：$VERSION"

echo "➡ 覆盖系统 nginx 配置 ..."
cp -f "$SRC/nginx/nginx.conf" "$NGX_SYS/nginx.conf"
cp -f "$SRC/nginx/mime.types" "$NGX_SYS/mime.types"

# 覆盖 conf.d/*
echo "➡ 覆盖 conf.d ..."
mkdir -p "$NGX_CONF_D"
rm -f "$NGX_CONF_D"/*.conf
cp -f "$SRC/nginx/site.conf" "$NGX_CONF_D/site.conf"
cp -f "$SRC/nginx/https-redirect.conf" "$NGX_CONF_D/https-redirect.conf"
mkdir -p "$NGX_SNIPPETS"
cp -f "$SRC/nginx/web.conf" "$NGX_SNIPPETS/web.conf"

echo "➡ 测试 nginx 配置 ..."
nginx -t

echo "➡ 重启 nginx ..."
systemctl restart nginx

echo "➡ 切换 /srv/prod → prod-blue"
ln -sfn "$PROD_BLUE" "$PROD_LINK"

echo "==========================================="
echo "🎉 部署成功！当前使用：BLUE"
echo "==========================================="
