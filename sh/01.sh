#!/usr/bin/env bash
set -e

###############################################
# RBJT Global — Auto Fix ENV Symlinks (v1)
###############################################
ENV_DIR="/srv/srv/deploy/prod-template/env"
BLUE_TARGET="../../prod-blue-template/env/prod-blue.env"
GREEN_TARGET="../../prod-green-template/env/prod-green.env"

mkdir -p "$ENV_DIR"
cd "$ENV_DIR"

# 修复 blue 环境软链接
if [ -L "prod-blue.env" ]; then
    :
elif [ -e "prod-blue.env" ]; then
    rm -f prod-blue.env
    ln -s $BLUE_TARGET prod-blue.env
else
    ln -s $BLUE_TARGET prod-blue.env
fi

# 修复 green 环境软链接
if [ -L "prod-green.env" ]; then
    :
elif [ -e "prod-green.env" ]; then
    rm -f prod-green.env
    ln -s $GREEN_TARGET prod-green.env
else
    ln -s $GREEN_TARGET prod-green.env
fi

echo "✓ ENV symlinks ensured"
echo "-----------------------------------------------"



###############################################
# RBJT Global — Blue-Green Deploy (v13)
###############################################
echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v13)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
DEPLOY_ROOT=$REPO_ROOT/deploy
ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json


#################################################
# 1. 检测当前在线环境
#################################################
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

  if [[ "$value" != "blue" && "$value" != "green" ]]; then
    value="blue"
  fi

  echo "$value"
}

ACTIVE=$(parse_active_env)
TARGET=$([[ "$ACTIVE" == "blue" ]] && echo "green" || echo "blue")

echo "➡ 当前在线环境：$ACTIVE"
echo "➡ 本次构建目标：$TARGET"

TARGET_DIR="$BASE/prod-$TARGET"


#################################################
# 2. 清理旧版本（完整替换）
#################################################
echo "➡ 清理旧版本..."
rm -rf $TARGET_DIR
mkdir -p $TARGET_DIR


#################################################
# 3. 同步部署模板
#################################################
echo "➡ 同步 prod-template..."
rsync -a --delete $DEPLOY_ROOT/prod-template/ $TARGET_DIR/


#################################################
# 4. 同步 source 代码
#################################################
echo "➡ 同步 source 代码..."
rsync -a $REPO_ROOT/source/ $TARGET_DIR/source/


#################################################
# 5. 写入环境变量
#################################################
echo "➡ 写入 env..."
cp $DEPLOY_ROOT/prod-template/env/prod-$TARGET.env $TARGET_DIR/env/.env


#################################################
# 6. 前端构建流程
#################################################
echo "➡ 开始构建前端..."
cd $TARGET_DIR/source/apps/web
pnpm install --no-frozen-lockfile
pnpm build


#################################################
# 7. 覆盖 release/web
#################################################
echo "➡ 覆盖 release/web..."
rm -rf $TARGET_DIR/release/web
mkdir -p $TARGET_DIR/release/web
cp -r out/* $TARGET_DIR/release/web/


#################################################
# 8. 健康检查
#################################################
echo "➡ 健康检查中..."
curl -sf http://localhost/test || { echo "❌ 构建健康检查失败"; exit 1; }


#################################################
# 9. 写入版本信息
#################################################
echo "➡ 写入版本信息..."

PREV_VERSION_JSON=$(cat "$VERSION_FILE" 2>/dev/null || echo "{}")
GIT_COMMIT=$(cd "$REPO_ROOT" && git rev-parse --short HEAD || echo "unknown")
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


#################################################
# 10. 切换 prod-active 软连接
#################################################
echo "➡ 切换 prod-active → prod-$TARGET ..."
ln -sfn "$TARGET_DIR" "$BASE/prod-active"



#################################################
# 11. 分发 NGINX 文件（无中转目录）
#################################################
echo "➡ 分发 Nginx 配置文件到 /etc/nginx ..."

NGX_SRC="$DEPLOY_ROOT/nginx"
NGX_DST="/etc/nginx"

mkdir -p $NGX_DST/conf.d

cp -f $NGX_SRC/nginx.conf $NGX_DST/nginx.conf
cp -f $NGX_SRC/mime.types $NGX_DST/mime.types
cp -f $NGX_SRC/web.conf $NGX_DST/web.conf

cp -f $NGX_SRC/upstream-blue.conf  $NGX_DST/upstream-blue.conf
cp -f $NGX_SRC/upstream-green.conf $NGX_DST/upstream-green.conf

# 写入 active upstream
cp -f $NGX_SRC/upstream-$TARGET.conf $NGX_DST/upstream-active.conf

# conf.d
cp -f $NGX_SRC/conf.d/*.conf $NGX_DST/conf.d/
cp -f $NGX_SRC/40-site-https.conf $NGX_DST/conf.d/40-site-https.conf

echo "✓ Nginx 配置文件分发完成"



#################################################
# 12. 生成回滚脚本
#################################################
echo "➡ 生成回滚脚本..."

ROLLBACK_SCRIPT=/srv/monitor/rollback_latest.sh

cat > "$ROLLBACK_SCRIPT" <<EOF
#!/usr/bin/env bash
set -e
echo "➡ 回滚至 prod-$ACTIVE..."

# 恢复 Nginx upstream
cp "$NGX_SRC/upstream-$ACTIVE.conf" /etc/nginx/upstream-active.conf

# 恢复 prod-active
ln -sfn "$BASE/prod-$ACTIVE" "$BASE/prod-active"

# 恢复版本信息
cat > "$VERSION_FILE" <<'JSON'
$PREV_VERSION_JSON
JSON

nginx -t && systemctl reload nginx
echo "✔ 回滚完成 → prod-$ACTIVE"
EOF

chmod +x "$ROLLBACK_SCRIPT"



#################################################
# 13. Reload Nginx
#################################################
echo "➡ 重载 Nginx..."
nginx -t && systemctl reload nginx


echo "=============================================="
echo "✔ 部署完成 → 已上线 prod-$TARGET"
echo "=============================================="
