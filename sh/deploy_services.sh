#!/usr/bin/env bash
# RBJT Global - 微服务部署脚本
#
# 用法：
#   由 GitHub Actions 直接调用：
#     bash /srv/sh/deploy_services.sh
#
# 约定：
#   - 镜像 tar 包目录：/srv/images/*.tar
#   - docker-compose 文件：/srv/services/docker-compose.yml

set -euo pipefail

IMAGES_DIR="/srv/images"
COMPOSE_FILE="/srv/services/docker-compose.yml"

if [ ! -d "$IMAGES_DIR" ]; then
  echo "[ERROR] 镜像目录不存在：$IMAGES_DIR"
  exit 1
fi

if [ ! -f "$COMPOSE_FILE" ]; then
  echo "[ERROR] 找不到 docker-compose 文件：$COMPOSE_FILE"
  exit 1
fi

echo "==> 加载所有微服务镜像..."

shopt -s nullglob
for tarball in "$IMAGES_DIR"/*.tar; do
  # gateway.tar 交给单独的脚本处理，这里可以选择跳过
  base="$(basename "$tarball")"
  if [ "$base" = "gateway.tar" ]; then
    echo "    跳过：$tarball（由 deploy_gateway.sh 处理）"
    continue
  fi

  echo "    加载镜像：$tarball"
  docker load -i "$tarball"
done
shopt -u nullglob

echo "==> 更新并启动所有微服务容器..."
docker compose -f "$COMPOSE_FILE" up -d

echo "==> 微服务部署完成。"
