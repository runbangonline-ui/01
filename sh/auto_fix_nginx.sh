#!/usr/bin/env bash
set -e

NGINX_CONF="/srv/nginx/nginx.conf"
NGINX_SITE="/etc/nginx/sites-enabled/default"

echo "==============================================="
echo " RBJT Global • Nginx 自动修复工具"
echo "==============================================="

if [ -f "$NGINX_CONF" ]; then
    echo "→ 同步 nginx.conf 到系统"
    cp "$NGINX_CONF" /etc/nginx/nginx.conf
fi

if [ -d "/srv/nginx" ]; then
    echo "→ 同步整个 /srv/nginx 目录到 /etc/nginx/"
    cp -a /srv/nginx/* /etc/nginx/
fi

echo "→ 测试 Nginx 配置"
nginx -t

echo "→ 重载 Nginx"
systemctl reload nginx

echo "Nginx 修复完成！"
