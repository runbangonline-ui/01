#!/usr/bin/env bash
set -euo pipefail

PROD_DIR="/srv/prod"
SOURCE_DIR="$PROD_DIR/source"
RUNTIME_DIR="$PROD_DIR/runtime"

echo "➡ 同步 source ..."
rm -rf "$SOURCE_DIR"
mkdir -p "$SOURCE_DIR"
rsync -a --delete /srv/srv/source/ "$SOURCE_DIR/"

echo "➡ 写入 env ..."
cp /srv/srv/deploy/prod-template/env/prod.env "$SOURCE_DIR/apps/web/.env"

echo "➡ 安装依赖 ..."
cd "$SOURCE_DIR"
pnpm install --no-frozen-lockfile

echo "➡ 构建 Next.js SSR ..."
cd "$SOURCE_DIR/apps/web"
pnpm build

echo "➡ 部署 PM2 ..."
mkdir -p "$RUNTIME_DIR"
cp /srv/srv/deploy/pm2/pm2-web.json "$RUNTIME_DIR/pm2-web.json"

pm2 delete web || true
pm2 start "$RUNTIME_DIR/pm2-web.json"
pm2 save

echo "➡ 重载 Nginx ..."
nginx -t && systemctl reload nginx

echo "✔ 部署完成（单环境 SSR）"
