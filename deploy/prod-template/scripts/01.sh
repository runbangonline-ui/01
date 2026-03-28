#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v13)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
DEPLOY_ROOT=$REPO_ROOT/deploy
ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json
NGINX_TEMPLATE=$DEPLOY_ROOT/nginx
RUNTIME_NGINX_DIR=/srv/nginx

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

prepare_runtime_nginx_dir() {
  # 防止 /srv/nginx 为坏链接、普通文件或缺失目录导致部署中断
  if [ -L "$RUNTIME_NGINX_DIR" ] && [ ! -e "$RUNTIME_NGINX_DIR" ]; then
    echo "⚠ 检测到坏链接：$RUNTIME_NGINX_DIR，自动移除后重建目录"
    rm -f "$RUNTIME_NGINX_DIR"
  elif [ -e "$RUNTIME_NGINX_DIR" ] && [ ! -d "$RUNTIME_NGINX_DIR" ]; then
    echo "⚠ 检测到非目录路径：$RUNTIME_NGINX_DIR，自动移除后重建目录"
    rm -rf "$RUNTIME_NGINX_DIR"
  fi

  mkdir -p "$RUNTIME_NGINX_DIR/conf.d"
}

sync_nginx_templates() {
  echo "➡ 同步 Nginx 模板（模板层 -> 运行层，可重复执行）..."
  prepare_runtime_nginx_dir
  rsync -a --delete "$NGINX_TEMPLATE/" "$RUNTIME_NGINX_DIR/"

  # 与常见系统 Nginx include /etc/nginx/conf.d/*.conf 保持兼容
  mkdir -p /etc/nginx/conf.d

  # 说明：下面 3 个文件会被模板覆盖到 /etc/nginx/conf.d/
  local managed_confs=(
    "zzjt.net.conf"
    "rbjtglobal.com.conf"
    "upstream-active.conf"
  )

  echo "➡ 覆盖 /etc/nginx/conf.d 下的模板托管文件：${managed_confs[*]}"

  cp "$RUNTIME_NGINX_DIR/conf.d/zzjt.net.conf" /etc/nginx/conf.d/zzjt.net.conf
  cp "$RUNTIME_NGINX_DIR/conf.d/rbjtglobal.com.conf" /etc/nginx/conf.d/rbjtglobal.com.conf
  cp "$RUNTIME_NGINX_DIR/upstream-active.conf" /etc/nginx/conf.d/upstream-active.conf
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

echo "➡ 清理旧版本..."
rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_DIR"

echo "➡ 同步模板..."
rsync -a --delete "$DEPLOY_ROOT/prod-template/" "$TARGET_DIR/"

echo "➡ 复制 source 代码..."
rsync -a "$REPO_ROOT/source/" "$TARGET_DIR/source/"

echo "➡ 复制 env..."
cp "$DEPLOY_ROOT/prod-template/env/prod-$TARGET.env" "$TARGET_DIR/env/.env"

echo "➡ 开始构建前端..."
cd "$TARGET_DIR/source/apps/web"
pnpm install --no-frozen-lockfile
pnpm build

echo "➡ 覆盖 release/web（阿里云风格）"
rm -rf "$TARGET_DIR/release/web"
mkdir -p "$TARGET_DIR/release/web"
cp -r out/* "$TARGET_DIR/release/web/"

echo "➡ 健康检查构建产物..."
curl -sf http://localhost/test || { echo "❌ 构建失败"; exit 1; }

echo "➡ 写入版本信息..."
PREV_VERSION_JSON=$(cat "$VERSION_FILE" 2>/dev/null || echo "{}")
GIT_COMMIT=$(cd "$REPO_ROOT" && git rev-parse --short HEAD 2>/dev/null || echo "unknown")
BUILD_TIME=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
VERSION="$GIT_COMMIT-$BUILD_TIME"

VERSION_JSON=$(cat <<JSON
{
  "active": "prod-$TARGET",
  "version": "$VERSION",
  "commit": "$GIT_COMMIT",
  "built_at": "$BUILD_TIME"
}
JSON
)

echo "$VERSION_JSON" > "$TARGET_DIR/version.json"
echo "$VERSION_JSON" > "$TARGET_DIR/release/web/version.json"
echo "$VERSION_JSON" > "$VERSION_FILE"
echo "{\"active\":\"prod-$TARGET\"}" > "$ACTIVE_FILE"

echo "➡ 切换 prod-active 指向 prod-$TARGET..."
ln -sfn "$TARGET_DIR" "$BASE/prod-active"

echo "➡ 更新 Nginx upstream 至 prod-$TARGET..."
ln -sfn "$NGINX_TEMPLATE/upstream-$TARGET.conf" "$NGINX_TEMPLATE/upstream-active.conf"

sync_nginx_templates

echo "➡ 自动生成回滚脚本..."
ROLLBACK_SCRIPT=/srv/monitor/rollback_latest.sh

cat > "$ROLLBACK_SCRIPT" <<EOS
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
EOS
chmod +x "$ROLLBACK_SCRIPT"

echo "➡ 重载 Nginx..."
nginx -t && systemctl reload nginx

echo "=============================================="
echo " ✔ 构建 & 发布完成 → 已上线 prod-$TARGET"
echo "=============================================="
