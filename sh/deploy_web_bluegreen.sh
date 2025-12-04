#!/usr/bin/env bash
set -e

detect_template_root() {
    local script_dir repo_root
    script_dir=$(cd "$(dirname "$0")" && pwd)
    repo_root=$(cd "$script_dir/.." && pwd)

    if [ -d "$repo_root/source" ] && [ -d "$repo_root/nginx" ]; then
        echo "$repo_root"
        return
    fi

    if [ -d "/srv/srv/source" ] && [ -d "/srv/srv/nginx" ]; then
        echo "/srv/srv"
        return
    fi

    echo "❌ 无法定位模板根目录（需要包含 source 与 nginx）" >&2
    exit 1
}

TEMPLATE_ROOT=$(detect_template_root)
RUNTIME_ROOT="/srv"
BLUE="$RUNTIME_ROOT/prod-blue"
GREEN="$RUNTIME_ROOT/prod-green"
PROD_LINK="$RUNTIME_ROOT/prod"
TMP_DIR="$RUNTIME_ROOT/tmp/web_build"
CANONICAL_OUT="$TEMPLATE_ROOT/source/apps/web/out"

MONITOR_DIR="/srv/monitor"
mkdir -p "$MONITOR_DIR"

GREEN_COLOR="\033[1;32m"
BLUE_COLOR="\033[1;34m"
YELLOW_COLOR="\033[1;33m"
RED_COLOR="\033[1;31m"
RESET="\033[0m"


echo -e "${GREEN_COLOR}==============================================${RESET}"
echo -e "${GREEN_COLOR}     RBJT Global • Web Blue-Green Deploy      ${RESET}"
echo -e "${GREEN_COLOR}==============================================${RESET}\n"

# ------------------------------------------------------------------------------
# 1) 判断当前环境
# ------------------------------------------------------------------------------
if [ -L "$PROD_LINK" ]; then
    CURRENT=$(readlink "$PROD_LINK")
    if [[ "$CURRENT" == "$BLUE" ]]; then
        ACTIVE="blue"
        TARGET="green"
    else
        ACTIVE="green"
        TARGET="blue"
    fi
else
    echo -e "${RED_COLOR}错误：/srv/prod 不是一个软链接！${RESET}"
    exit 1
fi

echo -e "${YELLOW_COLOR}当前生产环境：${ACTIVE}${RESET}"
echo -e "${YELLOW_COLOR}部署目标新环境：${TARGET}${RESET}\n"


# ------------------------------------------------------------------------------
# 2) 准备统一构建输出
# ------------------------------------------------------------------------------
echo -e "${BLUE_COLOR}准备统一构建产物目录：$CANONICAL_OUT${RESET}"
mkdir -p "$CANONICAL_OUT"


# ------------------------------------------------------------------------------
# 3) 部署新产物
# ------------------------------------------------------------------------------
if [ ! -d "$TMP_DIR" ]; then
    echo -e "${RED_COLOR}错误：找不到构建产物目录 $TMP_DIR${RESET}"
    exit 1
fi

echo -e "${BLUE_COLOR}复制新前端构建产物到统一输出 ...${RESET}"
rm -rf "$CANONICAL_OUT"/*
cp -a "$TMP_DIR/." "$CANONICAL_OUT/"

echo -e "${BLUE_COLOR}刷新蓝绿 release/web 软链接 ...${RESET}"
mkdir -p "$BLUE/release" "$GREEN/release"
ln -sfn "$CANONICAL_OUT" "$BLUE/release/web"
ln -sfn "$CANONICAL_OUT" "$GREEN/release/web"


# ------------------------------------------------------------------------------
# 4) 健康检查
# ------------------------------------------------------------------------------
HEALTH_URL="https://rbjtglobal.com/health"
echo -e "${YELLOW_COLOR}等待新环境启动，准备健康检查...${RESET}"
sleep 3

echo -e "${BLUE_COLOR}执行健康检查：$HEALTH_URL${RESET}"

HEALTH_OK=0
for i in {1..10}; do
    STATUS=$(curl -k -o /dev/null -s -w "%{http_code}" "$HEALTH_URL" || true)

    if [[ "$STATUS" == "200" ]]; then
        echo -e "${GREEN_COLOR}✓ 健康检查通过（HTTP 200）${RESET}"
        HEALTH_OK=1
        break
    else
        echo -e "${YELLOW_COLOR}健康检查失败，重试($i/10)...${RESET}"
        sleep 2
    fi
done

# 如果健康检查失败 → 回滚
if [[ "$HEALTH_OK" -ne 1 ]]; then
    echo -e "${RED_COLOR}✗ 新环境健康检查失败，停止部署并回滚！${RESET}"
    exit 1
fi


# ------------------------------------------------------------------------------
# 5) 切换软链接到新环境
# ------------------------------------------------------------------------------
echo -e "${GREEN_COLOR}切换 /srv/prod → $TARGET${RESET}"
ln -sfn "$([ "$TARGET" == "blue" ] && echo "$BLUE" || echo "$GREEN")" "$PROD_LINK"


# ------------------------------------------------------------------------------
# 6) 写入新的激活环境与版本
# ------------------------------------------------------------------------------
echo -e "${BLUE_COLOR}更新监控文件...${RESET}"

echo "{\"active\": \"$TARGET\", \"timestamp\": \"$(date)\"}" > "$MONITOR_DIR/active_env.json"
echo "{\"version\": \"$(date +%Y%m%d_%H%M%S)\", \"env\": \"$TARGET\"}" > "$MONITOR_DIR/active_version.json"

echo -e "${GREEN_COLOR}蓝绿部署完成！${RESET}"
echo -e "${GREEN_COLOR}当前激活环境：$TARGET${RESET}"
echo -e "${GREEN_COLOR}==============================================${RESET}"
