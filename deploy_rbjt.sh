#!/usr/bin/env bash
set -euo pipefail

# RBJT 蓝绿部署脚本
# 目标：自动识别当前在线颜色，并把新版本部署到“另一颜色”，不切流量。

SITE_NAME="rbjt"
SITE_ROOT="${SITE_ROOT:-/srv/rbjt}"
ACTIVE_FILE="${ACTIVE_FILE:-$SITE_ROOT/monitor/active_env.json}"
ACTIVE_LINK="${ACTIVE_LINK:-$SITE_ROOT/prod}"
NGINX_ACTIVE_LINK="${NGINX_ACTIVE_LINK:-$SITE_ROOT/deploy/nginx/upstream-active.conf}"
SOURCE_WEB_DIR="${SOURCE_WEB_DIR:-$SITE_ROOT/release/web}"
LOCK_FILE="${LOCK_FILE:-/tmp/deploy_${SITE_NAME}.lock}"

BLUE_DIR="${BLUE_DIR:-$SITE_ROOT/prod-blue/release/web}"
GREEN_DIR="${GREEN_DIR:-$SITE_ROOT/prod-green/release/web}"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $*"; }
err() { echo "❌ $*" >&2; }

cleanup() {
  rm -f "$LOCK_FILE"
}
trap cleanup EXIT

if ! ( set -o noclobber; > "$LOCK_FILE" ) 2>/dev/null; then
  err "检测到正在进行中的 ${SITE_NAME} 部署（lock: $LOCK_FILE）"
  exit 1
fi

read_active_color() {
  # 优先从 prod 软链接判断
  if [ -L "$ACTIVE_LINK" ]; then
    local target
    target="$(readlink -f "$ACTIVE_LINK" || true)"
    case "$target" in
      *prod-blue*) echo "blue"; return 0 ;;
      *prod-green*) echo "green"; return 0 ;;
    esac
  fi

  # 其次从状态文件判断
  if [ -f "$ACTIVE_FILE" ]; then
    local raw
    raw="$(tr -d ' \n\r\t\"' < "$ACTIVE_FILE" | tr '[:upper:]' '[:lower:]')"
    case "$raw" in
      blue|green) echo "$raw"; return 0 ;;
    esac
  fi

  # 最后尝试从 nginx upstream-active 链接判断
  if [ -L "$NGINX_ACTIVE_LINK" ]; then
    local ng
    ng="$(readlink -f "$NGINX_ACTIVE_LINK" || true)"
    case "$ng" in
      *upstream-blue.conf) echo "blue"; return 0 ;;
      *upstream-green.conf) echo "green"; return 0 ;;
    esac
  fi

  return 1
}

ACTIVE_COLOR="$(read_active_color || true)"
if [ -z "$ACTIVE_COLOR" ]; then
  err "无法判断当前在线颜色，请检查：$ACTIVE_LINK / $ACTIVE_FILE / $NGINX_ACTIVE_LINK"
  exit 1
fi

if [ "$ACTIVE_COLOR" = "blue" ]; then
  TARGET_COLOR="green"
  TARGET_DIR="$GREEN_DIR"
else
  TARGET_COLOR="blue"
  TARGET_DIR="$BLUE_DIR"
fi

log "站点: $SITE_NAME"
log "当前在线颜色: $ACTIVE_COLOR"
log "本次部署目标颜色: $TARGET_COLOR"
log "源目录: $SOURCE_WEB_DIR"
log "目标目录: $TARGET_DIR"
log "说明: 只更新离线颜色，不切换流量，不影响在线站点"

if [ ! -d "$SOURCE_WEB_DIR" ]; then
  err "源目录不存在：$SOURCE_WEB_DIR"
  exit 1
fi

mkdir -p "$TARGET_DIR"

if command -v rsync >/dev/null 2>&1; then
  rsync -a --delete "$SOURCE_WEB_DIR/" "$TARGET_DIR/"
else
  find "$TARGET_DIR" -mindepth 1 -maxdepth 1 -exec rm -rf {} +
  cp -a "$SOURCE_WEB_DIR/." "$TARGET_DIR/"
fi

log "✅ 部署完成：$SITE_NAME 已更新到离线颜色 $TARGET_COLOR"
log "ℹ️ 如需切流，请在确认健康检查后执行独立切换脚本"
