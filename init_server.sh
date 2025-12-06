#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global – Server Init Script (single-env)"
echo "=============================================="

BASE=/srv
TEMPLATE=/srv/srv/deploy

mkdir -p $BASE/prod/source $BASE/prod/runtime

echo "➡ 复制 Nginx 配置（单环境）..."
mkdir -p /etc/nginx/conf.d
rsync -av $TEMPLATE/nginx/ /etc/nginx/

if [ -d "$BASE/prod/source/apps/web" ] && [ ! -f "$BASE/prod/source/apps/web/.env" ]; then
  echo "➡ 初始化 env ..."
  cp $TEMPLATE/prod-template/env/prod.env $BASE/prod/source/apps/web/.env
fi

echo "➡ 测试并重载 Nginx..."
nginx -t && systemctl reload nginx

echo "=============================================="
echo "✔ 初始化成功！运行 deploy/scripts/deploy_web.sh 完成首次部署。"
echo "=============================================="
