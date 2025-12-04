#!/usr/bin/env bash

REPO_ROOT=/srv/srv
TARGET=$REPO_ROOT/source

echo "➡ 检查模板是否被污染..."

BAD=$(find "$TARGET" -type d \( -name "node_modules" -o -name "dist" -o -name ".next" \))

if [ ! -z "$BAD" ]; then
  echo "❌ 模板被污染！请运行：git clean -fdx"
  exit 1
fi

echo "✔ 模板纯净"
