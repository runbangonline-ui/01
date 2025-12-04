#!/bin/bash
set -e

ROOT="/srv/repo/source"
APP="$ROOT/apps/web"
SHARED_DIR="$ROOT/packages/shared"

echo "=== RBJT v4 Final Build Script ==="
echo "Checking environment..."

if [ ! -d "$SHARED_DIR" ]; then
  echo "❌ ERROR: shared directory missing (expected at $SHARED_DIR)."
  exit 1
fi

if [ ! -x "$APP/node_modules/.bin/next" ]; then
  echo "Installing web dependencies..."
  cd "$APP"
  pnpm install
fi

echo "Running Next.js build..."
cd "$ROOT"
pnpm --filter web run build

echo "=== Done ==="
