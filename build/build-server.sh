#!/usr/bin/env bash
set -e

echo "=============================================="
echo " RBJT Global – Build Server Script (v1.0)"
echo "=============================================="

ROOT=$(pwd)

if ! command -v pnpm >/dev/null 2>&1; then
  echo "➡ pnpm 未找到，正在安装..."
  if command -v corepack >/dev/null 2>&1; then
    corepack prepare pnpm@latest --activate
  else
    npm install -g pnpm
  fi
fi

echo "➡ 安装依赖..."
pnpm install --frozen-lockfile

echo "➡ 构建所有 workspace..."
pnpm -r build

echo "➡ 打包 Web 前端 Next.js 静态文件..."
cd source/apps/web
pnpm build
cd $ROOT

echo "➡ 复制构建产物到 build/artifacts..."
rm -rf build/artifacts
mkdir -p build/artifacts/web

cp -r source/apps/web/out/* build/artifacts/web/

echo "➡ 生成 artifacts.json..."
cat <<EOF > build/artifacts/artifacts.json
{
  "version": "$(date +%Y%m%d%H%M%S)",
  "buildTime": "$(date)",
  "web": "out/"
}
EOF

echo "✔ 构建完成，可上传至 VPS"
