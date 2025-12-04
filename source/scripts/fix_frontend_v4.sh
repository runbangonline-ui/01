#!/bin/bash
set -e

FR="/srv/repo/source"

echo "== RBJT Web workspace v4 Final Fix =="

tailwind_content() {
  cat <<'TPL'
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "../../packages/shared/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
TPL
}

postcss_config() {
  cat <<'TPL'
import { tailwindcss } from "@tailwindcss/postcss";

export default {
  plugins: {
    tailwindcss: {},
  },
};
TPL
}

APPS=("web" "admin" "home" "root" "H5")

for APP in "${APPS[@]}"; do
  APP_PATH="$FR/apps/$APP"

  echo "Fixing $APP ..."

  mkdir -p "$APP_PATH"
  tailwind_content > "$APP_PATH/tailwind.config.js"
  postcss_config > "$APP_PATH/postcss.config.js"

  sed -i '/"compilerOptions": {/a\    "baseUrl": ".", "paths": { "@shared/*": ["../../packages/shared/*"] },' "$APP_PATH/tsconfig.json" || true

done

echo "== All apps patched =="
echo "Now run: cd $FR && pnpm --filter web run build"
