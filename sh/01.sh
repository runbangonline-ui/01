#!/usr/bin/env bash
set -e

###############################################
# RBJT Global — Auto Fix ENV Symlinks (v1)
# 每次运行 01.sh 自动确保 prod-blue.env / prod-green.env 软连接存在
###############################################
ENV_DIR="/srv/srv/deploy/prod-template/env"
BLUE_TARGET="../../prod-blue-template/env/prod-blue.env"
GREEN_TARGET="../../prod-green-template/env/prod-green.env"

mkdir -p "$ENV_DIR"
cd "$ENV_DIR"

# 修复 blue 环境软连接
if [ -L "prod-blue.env" ]; then
    :
elif [ -e "prod-blue.env" ]; then
    rm -f prod-blue.env
    ln -s $BLUE_TARGET prod-blue.env
else
    ln -s $BLUE_TARGET prod-blue.env
fi

# 修复 green 环境软连接
if [ -L "prod-green.env" ]; then
    :
elif [ -e "prod-green.env" ]; then
    rm -f prod-green.env
    ln -s $GREEN_TARGET prod-green.env
else
    ln -s $GREEN_TARGET prod-green.env
fi

echo "✓ ENV symlinks ensured (prod-blue.env / prod-green.env)"
echo "-----------------------------------------------"



###############################################
# RBJT Global — Blue-Green Deploy (v11 → v12)
###############################################
echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v12)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
DEPLOY_ROOT=$REPO_ROOT/deploy
ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json
NGINX_TEMPLATE=$DEPLOY_ROOT/nginx


# -------- 解析当前在线环境 --------
parse_active_env() {
  if [ ! -f "$ACTIVE_FILE" ]; then
    echo "blue"
    return
  fi

  local raw value
  raw=$(cat "$ACTIVE_FILE")

  value=$(echo "$raw" | sed -n 's/.*"active"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
  if [ -z "$value" ]; then
    value=$(echo "$raw" | tr -d '" ')
  fi

  value=${value#prod-}

  if [ "$value" != "blue" ] && [ "$value" != "green" ]; then
    value="blue"
  fi

  echo "$value"
}

ACTIVE=$(parse_active_env)

if [ "$ACTIVE" = "blue" ]; then
  TARGET="green"
else
  TARGET="blue"
fi

echo "➡ 当前在线环境：$ACTIVE"
echo "➡ 本次构建目标：$TARGET"

TARGET_DIR="$BASE/prod-$TARGET"


# -------- 清理旧版本 --------
echo "➡ 清理旧版本..."
rm -rf $TARGET_DIR
mkdir -p $TARGET_DIR


# -------- 同步部署模板 --------
echo "➡ 同步模板..."
rsync -a --delete $DEPLOY_ROOT/prod-template/ $TARGET_DIR/


# -------- 复制 source 代码 --------
echo "➡ 复制 source 代码..."
rsync -a $REPO_ROOT/source/ $TARGET_DIR/source/


# -------- 复制 env --------
echo "➡ 复制 env..."
cp $DEPLOY_ROOT/prod-template/env/prod-$TARGET.env $TARGET_DIR/env/.env


# -------- 开始构建前端 --------
echo "➡ 开始构建前端..."
cd $TARGET_DIR/source/apps/web
pnpm install --no-frozen-lockfile
pnpm build


# -------- 覆盖 release/web --------
echo "➡ 覆盖 release/web（阿里云风格）"
rm -rf $TARGET_DIR/release/web
mkdir -p $TARGET_DIR/release/web
cp -r out/* $TARGET_DIR/release/web/


# -------- 健康检查 --------
echo "➡ 健康检查构建产物..."
curl -sf http://localhost/test || { echo "❌ 构建失败"; exit 1; }


# -------- 写入版本信息 --------
echo "➡ 写入版本信息..."
PREV_VERSION_JSON=$(cat "$VERSION_FILE" 2>/dev/null || echo "{}")
GIT_COMMIT=$(cd "$REPO_ROOT" && git rev-parse --short HEAD 2>/dev/null || echo "unknown")
BUILD_TIME=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
VERSION="$GIT_COMMIT-$BUILD_TIME"

VERSION_JSON=$(cat <<EOF
{
  "active": "prod-$TARGET",
  "version": "$VERSION",
  "commit": "$GIT_COMMIT",
  "built_at": "$BUILD_TIME"
}
EOF
)

echo "$VERSION_JSON" > "$TARGET_DIR/version.json"
echo "$VERSION_JSON" > "$TARGET_DIR/release/web/version.json"
echo "$VERSION_JSON" > "$VERSION_FILE"
echo "{\"active\":\"prod-$TARGET\"}" > "$ACTIVE_FILE"


# -------- 切换 prod-active 指向 --------
echo "➡ 切换 prod-active 指向 prod-$TARGET..."
ln -sfn "$TARGET_DIR" "$BASE/prod-active"


# -------- 切换 NGINX upstream --------
echo "➡ 更新 Nginx upstream 至 prod-$TARGET..."
ln -sfn "$NGINX_TEMPLATE/upstream-$TARGET.conf" "$NGINX_TEMPLATE/upstream-active.conf"
cp "$NGINX_TEMPLATE/upstream-active.conf" /etc/nginx/conf.d/upstream-active.conf


# -------- 自动生成回滚脚本 --------
echo "➡ 自动生成回滚脚本..."
ROLLBACK_SCRIPT=/srv/monitor/rollback_latest.sh

cat > "$ROLLBACK_SCRIPT" <<EOF
#!/usr/bin/env bash
set -e

echo "➡ 回滚至：prod-$ACTIVE"
ln -sfn "$NGINX_TEMPLATE/upstream-$ACTIVE.conf" "$NGINX_TEMPLATE/upstream-active.conf"
cp "$NGINX_TEMPLATE/upstream-active.conf" /etc/nginx/conf.d/upstream-active.conf
ln -sfn "$BASE/prod-$ACTIVE" "$BASE/prod-active"
echo "{\"active\":\"prod-$ACTIVE\"}" > "$ACTIVE_FILE"
cat > "$VERSION_FILE" <<'JSON'
$PREV_VERSION_JSON
JSON
nginx -t && systemctl reload nginx
echo "✔ 已回滚至 prod-$ACTIVE"
EOF
chmod +x "$ROLLBACK_SCRIPT"


# -------- 重载 Nginx --------
echo "➡ 重载 Nginx..."
nginx -t && systemctl reload nginx


echo "=============================================="
echo " ✔ 构建 & 发布完成 → 已上线 prod-$TARGET"
echo "=============================================="
