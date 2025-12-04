#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global – Server Init Script (v1.0)"
echo "=============================================="

BASE=/srv
TEMPLATE=/srv/srv/deploy

mkdir -p $BASE/prod-blue
mkdir -p $BASE/prod-green

echo "➡ 创建 prod → prod-blue 默认软链接..."
ln -sfn $BASE/prod-blue $BASE/prod

echo "➡ 复制部署模板..."
rsync -av $TEMPLATE/prod-template/ $BASE/prod-blue/
rsync -av $TEMPLATE/prod-template/ $BASE/prod-green/

echo "➡ 初始化 Nginx 配置（阿里云风格）..."
mkdir -p /etc/nginx/conf.d
rsync -av $TEMPLATE/nginx/ /etc/nginx/

echo "➡ 设定 upstream 为 Blue（默认上线 Blue）"
ln -sfn $TEMPLATE/nginx/upstream-blue.conf $TEMPLATE/nginx/upstream-active.conf

echo "➡ 测试并重启 Nginx..."
nginx -t && systemctl reload nginx

echo "=============================================="
echo "✔ 初始化成功！现在可以执行 01.sh 发布生产环境。"
echo "=============================================="
