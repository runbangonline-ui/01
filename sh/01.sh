#!/usr/bin/env bash
set -e

echo "============================================"
echo "     RBJT Global — 蓝绿部署上线（最终版）"
echo "============================================"

SRC="/srv/srv"
NGINX_ETC="/etc/nginx"
BLUE="/srv/prod-blue"
GREEN="/srv/prod-green"

# --------------------------------------------------
# 0) 检查源目录
# --------------------------------------------------
if [ ! -d "$SRC" ]; then
  echo "❌ 错误：缺少 /srv/srv/，请确认 GitHub 同步成功"
  exit 1
fi

echo "✔ 已确认 /srv/srv 存在"

# --------------------------------------------------
# 1) 蓝绿环境目录补齐
# --------------------------------------------------
mkdir -p $BLUE/{release/source,env,current}
mkdir -p $GREEN/{release/source,env,current}

echo "✔ 蓝绿环境目录已初始化"

# --------------------------------------------------
# 2) 同步代码 & env
# --------------------------------------------------
rsync -av --delete "$SRC/source/" "$BLUE/release/source/"
rsync -av --delete "$SRC/env/" "$BLUE/env/"

rsync -av --delete "$SRC/source/" "$GREEN/release/source/"
rsync -av --delete "$SRC/env/" "$GREEN/env/"

echo "✔ 代码 & env 已同步到蓝绿环境"

# --------------------------------------------------
# 3) 写入版本号
# --------------------------------------------------
VERSION=$(date +%Y%m%d-%H%M%S)
echo "{\"version\":\"$VERSION\"}" > "$BLUE/current/version.json"
echo "{\"version\":\"$VERSION\"}" > "$GREEN/current/version.json"

echo "✔ 写入版本号：$VERSION"

# --------------------------------------------------
# 4) 切换 upstream → BLUE
# --------------------------------------------------
ln -sfn "$SRC/nginx/upstream-blue.conf" "$SRC/nginx/upstream-active.conf"

echo "✔ upstream-active.conf 已切换到 BLUE"

# --------------------------------------------------
# 5) 覆盖系统 Nginx 配置（非容器）
# --------------------------------------------------
echo "➡ 覆盖 nginx.conf ..."
cp -f "$SRC/nginx/nginx.conf" "$NGINX_ETC/nginx.conf"

echo "➡ 覆盖 mime.types ..."
cp -f "$SRC/nginx/mime.types" "$NGINX_ETC/mime.types"

echo "➡ 覆盖 conf.d/ ..."
mkdir -p "$NGINX_ETC/conf.d"
rsync -av --delete "$SRC/nginx/conf.d/" "$NGINX_ETC/conf.d/"

echo "✔ 所有 Nginx 配置已覆盖"

# --------------------------------------------------
# 6) 测试 Nginx 配置
# --------------------------------------------------
echo "➡ 测试 Nginx 配置..."
if nginx -t; then
  echo "✔ Nginx 配置正确"
else
  echo "❌ Nginx 配置错误，请检查 /srv/srv/nginx 目录！"
  exit 1
fi

# --------------------------------------------------
# 7) 重载系统 Nginx（没有容器）
# --------------------------------------------------
echo "➡ 重载 Nginx..."
systemctl reload nginx || systemctl restart nginx

echo "✔ Nginx 已启动"

# --------------------------------------------------
# 8) set active = BLUE
# --------------------------------------------------
ln -sfn "$BLUE" /srv/prod
echo "✔ /srv/prod 已指向 BLUE"

echo "============================================"
echo "🎉 部署成功！当前环境：prod-blue"
echo "============================================"
