#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v14, Full Reset Capable)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
DEPLOY_ROOT=$REPO_ROOT/deploy

ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json


#################################################
# 0. 确保关键目录存在（新 VPS 也能运行）
#################################################
mkdir -p $BASE
mkdir -p /etc/nginx/conf.d
mkdir -p /srv/monitor
mkdir -p /srv/logs


#################################################
# 1. 自动检测当前在线环境（新 VPS 默认=blue）
#################################################
parse_active_env() {
  if [ ! -f "$ACTIVE_FILE" ]; then
    echo "blue"
    return
  fi

  local raw value
  raw=$(cat "$ACTIVE_FILE")
  value=$(echo "$raw" | sed -n 's/.*"active"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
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
# 2. 清理旧 prod-$TARGET（保证全新部署可用）
#################################################
echo "➡ 清理旧 prod-$TARGET ..."
rm -rf $TARGET_DIR
mkdir -p $TARGET_DIR


#################################################
# 3. 同步 prod-template（蓝绿环境框架）
#################################################
echo "➡ 同步 prod-template ..."
rsync -a --delete $DEPLOY_ROOT/prod-template/ $TARGET_DIR/


#################################################
# 4. 同步 source 代码（完整复制）
#################################################
echo "➡ 同步 source 代码 ..."
rsync -a $REPO_ROOT/source/ $TARGET_DIR/source/


#################################################
# 5. 写入环境变量
#################################################
echo "➡ 写入 env ..."
mkdir -p $TARGET_DIR/env
cp $DEPLOY_ROOT/prod-template/env/prod-$TARGET.env $TARGET_DIR/env/.env


#################################################
# 6. 数据库迁移 & 初始数据
#################################################
echo "➡ 初始化数据库 ..."
MYSQL_CMD=${MYSQL_CMD:-mysql}
DB_SCHEMA="$TARGET_DIR/source/packages/db/schema.sql"
DB_SEED="$TARGET_DIR/source/packages/db/seed.sql"

if [ -f "$DB_SCHEMA" ]; then
  $MYSQL_CMD < "$DB_SCHEMA"
  if [ -f "$DB_SEED" ]; then
    $MYSQL_CMD < "$DB_SEED"
  fi
else
  echo "⚠️ 未找到 schema.sql，跳过数据库初始化"
fi


#################################################
# 7. 前端构建（Next.js Export）
#################################################
echo "➡ 构建前端 ..."
cd $TARGET_DIR/source/apps/web
pnpm install --no-frozen-lockfile
pnpm build


#################################################
# 8. 覆盖 release/web（必须清空）
#################################################
echo "➡ 覆盖 release/web ..."
rm -rf $TARGET_DIR/release/web
mkdir -p $TARGET_DIR/release/web
cp -r out/* $TARGET_DIR/release/web/


#################################################
# 9. 健康检查
#################################################
echo "➡ 健康检查中 ..."
curl -sf http://localhost/test || { echo "❌ 健康检查失败"; exit 1; }


#################################################
# 10. 写入版本信息
#################################################
echo "➡ 写入版本信息 ..."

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
# 11. 切换 prod-active
#################################################
echo "➡ 切换 prod-active → prod-$TARGET ..."
ln -sfn "$TARGET_DIR" "$BASE/prod-active"


#################################################
# 12. ⚡ 覆盖式写入 Nginx 配置（适配新 VPS）
#################################################
echo "➡ 分发 Nginx 配置文件到 /etc/nginx ..."

NGX_SRC="$DEPLOY_ROOT/nginx"
NGX_DST="/etc/nginx"

# 备份旧配置（安全起见）
BACKUP_DIR="/etc/nginx-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
cp -r /etc/nginx/* "$BACKUP_DIR/" || true

echo "➡ 旧 Nginx 已备份到：$BACKUP_DIR"


# 覆盖 nginx.conf / mime.types / web.conf
cp -f $NGX_SRC/nginx.conf        $NGX_DST/nginx.conf
cp -f $NGX_SRC/mime.types        $NGX_DST/mime.types
cp -f $NGX_SRC/web.conf          $NGX_DST/web.conf

# 覆盖 upstream
cp -f $NGX_SRC/upstream-blue.conf  $NGX_DST/upstream-blue.conf
cp -f $NGX_SRC/upstream-green.conf $NGX_DST/upstream-green.conf
cp -f $NGX_SRC/upstream-$TARGET.conf $NGX_DST/upstream-active.conf

# 覆盖 conf.d 目录
mkdir -p $NGX_DST/conf.d
cp -f $NGX_SRC/conf.d/*.conf $NGX_DST/conf.d/

# 覆盖 HTTPS 配置
cp -f $NGX_SRC/40-site-https.conf $NGX_DST/conf.d/40-site-https.conf

echo "✓ Nginx 配置已全部覆盖（保证新 VPS 100% 正常）"


#################################################
# 12. 生成回滚脚本
#################################################
echo "➡ 生成回滚脚本 ..."

ROLLBACK_SCRIPT=/srv/monitor/rollback_latest.sh

cat > "$ROLLBACK_SCRIPT" <<EOF
#!/usr/bin/env bash
set -e
echo "➡ 回滚至 prod-$ACTIVE ..."

cp "$NGX_SRC/upstream-$ACTIVE.conf" /etc/nginx/upstream-active.conf
ln -sfn "$BASE/prod-$ACTIVE" "$BASE/prod-active"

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
echo "➡ 重载 Nginx ..."
nginx -t && systemctl reload nginx


echo "=============================================="
echo "✔ 部署完成 → 已上线 prod-$TARGET"
echo "=============================================="
