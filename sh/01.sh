#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v16, Clean Edition)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv                     # GitHub 克隆目录
ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json

#################################################
# 0. 确保关键目录存在
#################################################
mkdir -p $BASE
mkdir -p /etc/nginx/conf.d
mkdir -p /srv/monitor
mkdir -p /srv/logs

#################################################
# 1. 自动检测当前在线环境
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
# 2. 清理旧 prod-$TARGET
#################################################
echo "➡ 清理旧 prod-$TARGET ..."
rm -rf $TARGET_DIR
mkdir -p $TARGET_DIR

#################################################
# 3.（已删除）不再同步 prod-template
#################################################
echo "➡ 已跳过 prod-template（因为已废弃）"

#################################################
# 4. 同步最新 source 代码
#################################################
echo "➡ 同步 source 代码 ..."
rsync -a $REPO_ROOT/source/ $TARGET_DIR/source/

#################################################
# 5. 写入 env（按真实 GitHub 路径）
#################################################
echo "➡ 写入 env ..."
mkdir -p $TARGET_DIR/env

if [[ "$TARGET" == "blue" ]]; then
  cp "$REPO_ROOT/deploy/prod-blue-template/env/prod-blue.env" "$TARGET_DIR/env/.env"
else
  cp "$REPO_ROOT/deploy/prod-green-template/env/prod-green.env" "$TARGET_DIR/env/.env"
fi

#################################################
# 6. 数据库初始化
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
# 7. 前端构建
#################################################
echo "➡ 构建前端 ..."
cd $TARGET_DIR/source/apps/web
pnpm install --no-frozen-lockfile
pnpm build

#################################################
# 8. 复制前端静态文件到 release/web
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
# 12. 分发 Nginx 配置
#################################################
echo "➡ 分发 Nginx 配置文件 ..."

NGX_SRC="$REPO_ROOT/nginx"
NGX_DST="/etc/nginx"

BACKUP_DIR="/etc/nginx-backup-$(date +%Y%m%d-%H%M%S)"
mkdir -p "$BACKUP_DIR"
cp -r /etc/nginx/* "$BACKUP_DIR/" || true

cp -f $NGX_SRC/nginx.conf          $NGX_DST/nginx.conf
cp -f $NGX_SRC/mime.types          $NGX_DST/mime.types
cp -f $NGX_SRC/web.conf            $NGX_DST/web.conf

cp -f $NGX_SRC/upstream-blue.conf  $NGX_DST/upstream-blue.conf
cp -f $NGX_SRC/upstream-green.conf $NGX_DST/upstream-green.conf
cp -f $NGX_SRC/upstream-$TARGET.conf $NGX_DST/upstream-active.conf

mkdir -p $NGX_DST/conf.d
cp -f $NGX_SRC/conf.d/*.conf $NGX_DST/conf.d/

#################################################
# 13. 生成回滚脚本
#################################################
ROLLBACK_SCRIPT=/srv/monitor/rollback_latest.sh

cat > "$ROLLBACK_SCRIPT" <<EOF
#!/usr/bin/env bash
set -e
echo "➡ 回滚至 prod-$ACTIVE ..."

cp "$NGX_SRC/upstream-$ACTIVE.conf" /etc/nginx/upstream-active.conf
ln -sfn "$BASE/prod-$ACTIVE" "$BASE/prod-active"

nginx -t && systemctl reload nginx
echo "✔ 回滚完成 → prod-$ACTIVE"
EOF

chmod +x "$ROLLBACK_SCRIPT"

#################################################
# 14. Reload Nginx
#################################################
echo "➡ 重载 Nginx ..."
nginx -t && systemctl reload nginx

echo "=============================================="
echo "✔ 部署完成 → 已上线 prod-$TARGET"
echo "=============================================="
