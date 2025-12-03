#!/bin/bash
set -e

echo "==========================================="
echo "   RBJT Global — 一键上线（Blue-Green）"
echo "==========================================="

SRC="/srv/srv"
NGX_SYS="/etc/nginx"
NGX_CONF_D="/etc/nginx/conf.d"

echo "➡ 同步代码到 prod-blue & prod-green ..."
rsync -av --delete $SRC/source/ /srv/prod-blue/release/source/
rsync -av --delete $SRC/env/ /srv/prod-blue/env/

rsync -av --delete $SRC/source/ /srv/prod-green/release/source/
rsync -av --delete $SRC/env/ /srv/prod-green/env/

echo "✔ 代码 & env 已同步"

# 写入版本号
VERSION=$(date +"%Y%m%d-%H%M%S")
echo "{\"version\":\"$VERSION\"}" > /srv/prod-blue/current/version.json
echo "{\"version\":\"$VERSION\"}" > /srv/prod-green/current/version.json
echo "✔ 版本号：$VERSION"

echo "➡ 切换 upstream-active.conf → upstream-blue.conf"
ln -sf /srv/srv/nginx/upstream-blue.conf /srv/srv/nginx/upstream-active.conf
ln -sf /srv/srv/nginx/upstream-blue.conf $NGX_CONF_D/upstream.conf

echo "➡ 覆盖系统 nginx 配置 ..."
cp -f $SRC/nginx/nginx.conf $NGX_SYS/nginx.conf
cp -f $SRC/nginx/mime.types $NGX_SYS/mime.types

# 覆盖 conf.d/*
echo "➡ 覆盖 conf.d ..."
mkdir -p $NGX_CONF_D
rm -f $NGX_CONF_D/*.conf
cp -f $SRC/nginx/site.conf $NGX_CONF_D/site.conf
cp -f $SRC/nginx/https-redirect.conf $NGX_CONF_D/https-redirect.conf
cp -f $SRC/nginx/web.conf $NGX_CONF_D/web.conf

# upstream 动态链接
ln -sf $SRC/nginx/upstream-blue.conf $NGX_CONF_D/upstream.conf

echo "➡ 测试 nginx 配置 ..."
nginx -t

echo "➡ 重启 nginx ..."
systemctl restart nginx

echo "➡ 切换 /srv/prod → prod-blue"
ln -sfn /srv/prod-blue /srv/prod

echo "==========================================="
echo "🎉 部署成功！当前使用：BLUE"
echo "==========================================="
