#!/usr/bin/env bash
set -euo pipefail

echo "=============================================="
echo " RBJT Global — Single-Environment SSR Deploy"
echo "=============================================="

BASE=/srv
REPO=/srv/srv
PROD=$BASE/prod
SRC=$PROD/source
RUNTIME=$PROD/runtime

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "❌ 缺少依赖：$1 未安装，请先安装后再运行此脚本。"
    exit 1
  fi
}

require_cmd rsync
require_cmd pnpm
require_cmd pm2
require_cmd nginx

mkdir -p $SRC $RUNTIME

echo "➡ 同步 source ..."
rsync -a --delete "$REPO/source/" "$SRC/"

echo "➡ 写入 env ..."
cp "$REPO/deploy/env/prod.env" "$SRC/apps/web/.env"

echo "➡ 安装依赖 ..."
cd "$SRC"
pnpm install --no-frozen-lockfile

echo "➡ 构建 SSR ..."
cd "$SRC/apps/web"
pnpm build

echo "➡ 部署 PM2 ..."
cp "$REPO/deploy/pm2/pm2-web.json" "$RUNTIME/pm2-web.json"

pm2 stop web || true
pm2 delete web || true
pm2 start "$RUNTIME/pm2-web.json"
pm2 save

echo "➡ 部署 Nginx ..."
mkdir -p /etc/nginx/conf.d
cp $REPO/deploy/nginx/nginx.conf /etc/nginx/nginx.conf
cp $REPO/deploy/nginx/mime.types /etc/nginx/mime.types
cp $REPO/deploy/nginx/upstream.conf /etc/nginx/upstream.conf
cp $REPO/deploy/nginx/conf.d/*.conf /etc/nginx/conf.d/

nginx -t && systemctl reload nginx

echo "=============================================="
echo "✔ 部署完成（单环境 SSR 已上线）"
echo "=============================================="
