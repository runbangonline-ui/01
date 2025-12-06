#!/usr/bin/env bash
set -euo pipefail

echo "=============================================="
echo " RBJT Global — Single Environment Deploy (SSR + PM2)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
NGX_SRC="$REPO_ROOT/deploy/nginx"
PM2_TEMPLATE_DIR="$REPO_ROOT/deploy/pm2"

APP_DIR="$BASE/prod"
SOURCE_DIR="$APP_DIR/source"
RUNTIME_DIR="$APP_DIR/runtime"
ENV_DIR="$APP_DIR/env"

mkdir -p "$SOURCE_DIR" "$RUNTIME_DIR" "$ENV_DIR"

echo "➡ 同步 source 代码 ..."
rm -rf "$SOURCE_DIR"
rsync -a --delete "$REPO_ROOT/source/" "$SOURCE_DIR/"

echo "➡ 写入 .env ..."
cp "$REPO_ROOT/deploy/prod-blue-template/env/prod-blue.env" "$ENV_DIR/.env"
cp "$REPO_ROOT/deploy/prod-blue-template/env/prod-blue.env" "$SOURCE_DIR/apps/web/.env"

echo "➡ SSR 构建 ..."
cd "$SOURCE_DIR/apps/web"
pnpm install --no-frozen-lockfile
pnpm build
cd - >/dev/null

echo "➡ 清理旧静态文件 ..."
rm -rf "$APP_DIR/release"
rm -rf "$SOURCE_DIR/apps/web/out"

echo "➡ 写入 PM2 配置 ..."
cp "$PM2_TEMPLATE_DIR/pm2-web-blue.json" "$RUNTIME_DIR/pm2-web.json"

echo "➡ 停止旧 PM2 ..."
pm2 stop web 2>/dev/null || true
pm2 delete web 2>/dev/null || true

echo "➡ 启动 PM2（端口 3000） ..."
pm2 start "$RUNTIME_DIR/pm2-web.json" --name web
pm2 save

echo "➡ 清理旧 Nginx 配置 ..."
rm -f /etc/nginx/conf.d/*.conf
rm -f /etc/nginx/upstream*.conf

echo "➡ 分发 Nginx 配置 ..."
cp "$NGX_SRC/nginx.conf" /etc/nginx/nginx.conf
cp "$NGX_SRC/mime.types" /etc/nginx/mime.types
cp "$NGX_SRC/conf.d/web.conf" /etc/nginx/conf.d/web.conf

cat > /etc/nginx/upstream.conf <<EOF
upstream web_backend {
    server 127.0.0.1:3000;
}
EOF

echo "➡ 校验 Nginx 配置 ..."
nginx -t

echo "➡ 重载 Nginx ..."
systemctl reload nginx

echo "=============================================="
echo "✔ 单环境部署完成 — SSR 正在运行（端口 3000）"
echo "=============================================="
