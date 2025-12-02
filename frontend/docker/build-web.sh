#!/bin/bash
set -e

ROOT="/srv/repo/source/frontend"
APP="$ROOT/apps/web"

echo "=== RBJT v4 Final Build Script ==="
echo "Checking environment..."

if [ ! -d "$ROOT/shared" ]; then
  echo "❌ ERROR: shared directory missing."
  exit 1
fi

if ! [ -x "$APP/node_modules/.bin/next" ]; then
  echo "Installing web dependencies..."
  cd $APP
  pnpm install
fi

echo "Running Next.js build..."
cd $ROOT
pnpm --filter web run build

echo "=== Done ==="