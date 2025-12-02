#!/usr/bin/env bash
# RBJT Global - 前端蓝绿部署脚本（最终版）
# 用法：
#   bash /srv/sh/deploy_web_bluegreen.sh /srv/tmp/web_release.tar.gz

set -euo pipefail

TARBALL="${1:-}"

if [ -z "$TARBALL" ]; then
  echo "[ERROR] 请传入 tar 包路径，例如：/srv/tmp/web_release.tar.gz"
  exit 1
fi

if [ ! -f "$TARBALL" ]; then
  echo "[ERROR] 找不到 tar 包：$TARBALL"
  exit 1
fi

echo "==> 当前 /srv/prod 指向："
CURRENT_TARGET=""
if [ -L /srv/prod ]; then
  CURRENT_TARGET="$(readlink -f /srv/prod || true)"
  echo "    $CURRENT_TARGET"
else
  echo "    /srv/prod 还没有配置软链接，默认认为当前是 prod-blue。"
  CURRENT_TARGET="/srv/prod-blue"
fi

# 计算“空闲环境”
if [ "$CURRENT_TARGET" = "/srv/prod-blue" ]; then
  INACTIVE_ENV="/srv/prod-green"
  NEW_COLOR="green"
  OLD_COLOR="blue"
else
  INACTIVE_ENV="/srv/prod-blue"
  NEW_COLOR="blue"
  OLD_COLOR="green"
fi

RELEASE_DIR="$INACTIVE_ENV/release/web"

echo "==> 空闲环境：$INACTIVE_ENV"
echo "==> 释放目录：$RELEASE_DIR"

mkdir -p "$RELEASE_DIR"

echo "==> 清理旧的前端产物..."
rm -rf "${RELEASE_DIR:?}/"*

echo "==> 解压新产物到空闲环境..."
tar xzf "$TARBALL" -C "$RELEASE_DIR"

# 这里如果你的前端是通过 Node 服务器/容器跑的，可以在这里重启对应服务
# 例如：
#   docker compose -f $INACTIVE_ENV/compose/docker-compose.yml up -d frontend-web

# TODO：你以后可以在这里加健康检查逻辑（curl http://127.0.0.1/...）

echo "==> 切换 /srv/prod → $INACTIVE_ENV"
ln -sfn "$INACTIVE_ENV" /srv/prod

echo "==> 切换完成：$OLD_COLOR → $NEW_COLOR"
