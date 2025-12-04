#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v11)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
DEPLOY_ROOT=$REPO_ROOT/deploy
ACTIVE=$(cat /srv/monitor/active_env.json)

if [ "$ACTIVE" = "blue" ]; then
  TARGET="green"
else
  TARGET="blue"
fi

echo "➡ 当前在线环境：$ACTIVE"
echo "➡ 本次构建目标：$TARGET"
TARGET_DIR="$BASE/prod-$TARGET"

echo "➡ 清理旧版本..."
rm -rf $TARGET_DIR
mkdir -p $TARGET_DIR

echo "➡ 同步模板..."
rsync -a --delete $DEPLOY_ROOT/prod-template/ $TARGET_DIR/

echo "➡ 复制 source 代码..."
rsync -a $REPO_ROOT/source/ $TARGET_DIR/source/

echo "➡ 复制 env..."
cp $DEPLOY_ROOT/prod-template/env/prod-$TARGET.env $TARGET_DIR/env/.env

echo "➡ 开始构建前端..."
cd $TARGET_DIR/source/apps/web
pnpm install --no-frozen-lockfile
pnpm build

echo "➡ 覆盖 release/web（阿里云风格）"
rm -rf $TARGET_DIR/release/web
mkdir -p $TARGET_DIR/release/web
cp -r out/* $TARGET_DIR/release/web/

echo "➡ 健康检查构建产物..."
curl -sf http://localhost/test || { echo "❌ 构建失败"; exit 1; }

echo "=============================================="
echo " ✔ 构建完成，可执行 switch.sh 切换"
echo "=============================================="
