#!/bin/bash
# ============================================================
# RBJT Global — lockfile_fix.sh
# 修复 pnpm-lock.yaml（用于解决“锁文件落后导致构建失败”问题）
# 放置目录：sh/lockfile_fix.sh
# ============================================================

set -euo pipefail

echo "==============================================="
echo "   RBJT Global — 自动修复 pnpm-lock.yaml"
echo "==============================================="

# 自动定位 GitHub 仓库根目录（模板层）
detect_repo_root() {
  local script_dir repo_root
  script_dir=$(cd "$(dirname "$0")" && pwd)
  repo_root=$(cd "$script_dir/.." && pwd)

  if [[ -f "$repo_root/pnpm-lock.yaml" ]]; then
    echo "$repo_root"
    return
  fi

  if [[ -f "$repo_root/source/pnpm-lock.yaml" ]]; then
    echo "$repo_root/source"
    return
  fi

  if [[ -f "/srv/srv/pnpm-lock.yaml" ]]; then
    echo "/srv/srv"
    return
  fi

  if [[ -f "/srv/srv/source/pnpm-lock.yaml" ]]; then
    echo "/srv/srv/source"
    return
  fi

  echo "❌ 无法定位仓库根目录（未找到 pnpm-lock.yaml）" >&2
  exit 1
}

ROOT=$(detect_repo_root)
echo "➡ 仓库根目录：$ROOT"
echo

cd "$ROOT"

if ! command -v pnpm >/dev/null 2>&1; then
  echo "❌ 未安装 pnpm，无法修复锁文件"
  echo "请先执行：npm install -g pnpm"
  exit 1
fi

# ------------------------------------------------------------
# 1) 安装依赖（自动修复 lockfile）
# ------------------------------------------------------------
echo "➡ 执行 pnpm install（更新依赖与锁文件）..."
pnpm install

# ------------------------------------------------------------
# 2) 更新依赖到最新兼容版本（确保所有 workspace 对齐）
# ------------------------------------------------------------
echo "➡ 执行 pnpm update（刷新所有 workspace 锁文件）..."
pnpm update --latest

echo
echo "==============================================="
echo "   🎉 pnpm-lock.yaml 修复完成"
echo "==============================================="
echo "请将更新后的 pnpm-lock.yaml 推送到 GitHub"
echo
