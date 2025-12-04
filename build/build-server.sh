#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
ARTIFACT_DIR="${REPO_ROOT}/build/artifacts"

echo "Preparing build artifacts directory at ${ARTIFACT_DIR}"
mkdir -p "${ARTIFACT_DIR}"

if command -v pnpm >/dev/null 2>&1; then
  echo "pnpm detected; install and build workspace packages"
  (cd "${REPO_ROOT}/source" && pnpm install && pnpm build)
else
  echo "pnpm is not installed on this runner; skipping workspace build."
fi

echo "Collecting placeholder artifacts"
find "${ARTIFACT_DIR}" -maxdepth 2 -type f -print
