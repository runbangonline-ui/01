#!/usr/bin/env bash
set -euo pipefail

echo "=============================================="
echo " RBJT Global — Blue-Green Deploy (v19, SSR + PM2)"
echo "=============================================="

BASE=/srv
REPO_ROOT=/srv/srv
ACTIVE_FILE=/srv/monitor/active_env.json
VERSION_FILE=/srv/monitor/active_version.json
NGX_SRC="$REPO_ROOT/deploy/nginx"
PM2_TEMPLATE_DIR="$REPO_ROOT/deploy/pm2"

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

target_port=$([[ "$TARGET" == "blue" ]] && echo "3001" || echo "3002")
target_name="web-$TARGET"

TARGET_DIR="$BASE/prod-$TARGET"
TARGET_SOURCE="$TARGET_DIR/source"
TARGET_RUNTIME="$TARGET_DIR/runtime"

#################################################
# 2. 清理旧 prod-$TARGET
#################################################
echo "➡ 清理旧 prod-$TARGET ..."
rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_SOURCE" "$TARGET_RUNTIME"

#################################################
# 3. 同步最新 source 代码
#################################################
echo "➡ 同步 source 代码 ..."
rsync -a --delete "$REPO_ROOT/source/" "$TARGET_SOURCE/"

#################################################
# 4. 写入 env（按真实 GitHub 路径）
#################################################
echo "➡ 写入 env ..."
mkdir -p "$TARGET_DIR/env"

if [[ "$TARGET" == "blue" ]]; then
  cp "$REPO_ROOT/deploy/prod-blue-template/env/prod-blue.env" "$TARGET_DIR/env/.env"
  cp "$REPO_ROOT/deploy/prod-blue-template/env/prod-blue.env" "$TARGET_SOURCE/apps/web/.env"
else
  cp "$REPO_ROOT/deploy/prod-green-template/env/prod-green.env" "$TARGET_DIR/env/.env"
  cp "$REPO_ROOT/deploy/prod-green-template/env/prod-green.env" "$TARGET_SOURCE/apps/web/.env"
fi

#################################################
# 5. SSR 构建
#################################################
echo "➡ 构建 SSR 前端 ..."
cd "$TARGET_SOURCE/apps/web"
pnpm install --no-frozen-lockfile
pnpm build
cd - >/dev/null

#################################################
# 6. 清理无需的静态 out/ 目录
#################################################
echo "➡ 清理过期的静态构建 ..."
rm -rf "$TARGET_DIR/release"
rm -rf "$TARGET_SOURCE/apps/web/out"

#################################################
# 7. 写入 PM2 配置
#################################################
echo "➡ 写入 PM2 配置 ..."
if [[ "$TARGET" == "blue" ]]; then
  cp "$PM2_TEMPLATE_DIR/pm2-web-blue.json" "$TARGET_RUNTIME/pm2-web.json"
else
  cp "$PM2_TEMPLATE_DIR/pm2-web-green.json" "$TARGET_RUNTIME/pm2-web.json"
fi

#################################################
# 8. 停止旧 PM2 进程
#################################################
echo "➡ 停止旧 PM2 进程 web-$ACTIVE ..."
pm2 stop "web-$ACTIVE" 2>/dev/null || true
pm2 delete "web-$ACTIVE" 2>/dev/null || true

#################################################
# 9. 启动新的 SSR 服务
#################################################
echo "➡ 启动 PM2 进程 $target_name (port: $target_port) ..."
pm2 start "$TARGET_RUNTIME/pm2-web.json"
pm2 save

#################################################
# 10. 写入版本信息
#################################################
GIT_COMMIT=$(cd "$REPO_ROOT" && git rev-parse --short HEAD || echo "unknown")
BUILD_TIME=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
VERSION="$GIT_COMMIT-$BUILD_TIME"

VERSION_JSON=$(cat <<'VERSION_JSON_EOF'
{
  "active": "prod-$TARGET",
  "version": "$VERSION",
  "commit": "$GIT_COMMIT",
  "built_at": "$BUILD_TIME"
}
VERSION_JSON_EOF
)

echo "$VERSION_JSON" > "$TARGET_DIR/version.json"
echo "$VERSION_JSON" > "$VERSION_FILE"
echo "{\"active\":\"prod-$TARGET\"}" > "$ACTIVE_FILE"

#################################################
# 11. 切换 prod-active
#################################################
echo "➡ 切换 prod-active → prod-$TARGET ..."
ln -sfn "$TARGET_DIR" "$BASE/prod-active"

#################################################
# 12. 分发 Nginx 配置（Clean Mode）
#################################################
echo "➡ 清理旧的 Nginx 配置 ..."

# 清理所有遗留 site 配置
rm -f /etc/nginx/conf.d/site.conf
rm -f /etc/nginx/conf.d/default.conf
rm -f /etc/nginx/conf.d/https-redirect.conf
rm -f /etc/nginx/conf.d/40-site-https.conf
# 清理可能存在的旧版 web.conf（确保仅使用 conf.d/web.conf）
rm -f /etc/nginx/web.conf

# 清理所有遗留 upstream（避免 duplicate upstream）
rm -f /etc/nginx/upstream-blue.conf
rm -f /etc/nginx/upstream-green.conf
rm -f /etc/nginx/upstream-active.conf

# 清理所有 sites-available 遗留文件（如果目录存在）
rm -f /etc/nginx/sites-available/*.conf 2>/dev/null || true
rm -f /etc/nginx/sites-enabled/*.conf 2>/dev/null || true

echo "➡ 分发 Nginx 配置文件（Clean Mode） ..."

NGX_DST="/etc/nginx"
mkdir -p "$NGX_DST/conf.d"

# 分发核心配置
cp -f $NGX_SRC/nginx.conf          $NGX_DST/nginx.conf
cp -f $NGX_SRC/mime.types          $NGX_DST/mime.types
cp -f $NGX_SRC/conf.d/web.conf     $NGX_DST/conf.d/web.conf

# 分发 upstream（先清理再分发）
rm -f /etc/nginx/upstream-*.conf
cp -f $NGX_SRC/upstream-$TARGET.conf $NGX_DST/upstream-active.conf

# 安全头
if [ -f "$NGX_SRC/conf.d/security.conf" ]; then
  cp -f $NGX_SRC/conf.d/security.conf $NGX_DST/conf.d/security.conf
fi

echo "➡ 校验 Nginx 配置是否唯一有效 ..."
grep -R "upstream web_backend" -n /etc/nginx
grep -R "server_name rbjtglobal.com" -n /etc/nginx

nginx -t


#################################################
# 13. 生成回滚脚本（含 PM2 切换）
#################################################
ROLLBACK_SCRIPT=/srv/monitor/rollback_latest.sh

cat > "$ROLLBACK_SCRIPT" <<ROLLBACK_EOF
#!/usr/bin/env bash
set -euo pipefail

echo "➡ 回滚至 prod-$ACTIVE ..."

pm2 stop "web-$TARGET" 2>/dev/null || true
pm2 delete "web-$TARGET" 2>/dev/null || true

if [ -f "$BASE/prod-$ACTIVE/runtime/pm2-web.json" ]; then
  pm2 start "$BASE/prod-$ACTIVE/runtime/pm2-web.json"
  pm2 save
fi

ln -sfn "$BASE/prod-$ACTIVE" "$BASE/prod-active"
cp "$NGX_SRC/upstream-$ACTIVE.conf" "$NGX_DST/upstream-active.conf"

echo "{\"active\":\"prod-$ACTIVE\"}" > "$ACTIVE_FILE"
if [ -f "$BASE/prod-$ACTIVE/version.json" ]; then
  cp "$BASE/prod-$ACTIVE/version.json" "$VERSION_FILE"
fi

nginx -t && systemctl reload nginx

echo "✔ 回滚完成 → prod-$ACTIVE"
ROLLBACK_EOF

chmod +x "$ROLLBACK_SCRIPT"

#################################################
# 14. Reload Nginx
#################################################
echo "➡ 重载 Nginx ..."
nginx -t && systemctl reload nginx

echo "=============================================="
echo "✔ 部署完成 → 已上线 prod-$TARGET"
echo "=============================================="
