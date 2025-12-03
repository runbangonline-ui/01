#!/bin/bash
set -e

FR="/srv/repo/source/frontend"

echo "== RBJT Frontend v4 Final Fix =="

cd $FR
pnpm add -D tailwindcss@latest @tailwindcss/postcss@latest postcss@latest

APPS=("web" "admin" "home" "root" "H5")

for APP in "${APPS[@]}"; do
  APP_PATH="$FR/apps/$APP"

  echo "Fixing $APP..."

  cat > "$APP_PATH/tailwind.config.js" <<'EOF'
export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "../shared/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
EOF

  cat > "$APP_PATH/postcss.config.js" <<'EOF'
import { tailwindcss } from "@tailwindcss/postcss";

export default {
  plugins: {
    tailwindcss: {},
  },
};
EOF

  sed -i '/"compilerOptions": {/a\    "baseUrl": ".", "paths": { "@shared/*": ["../shared/*"] },' "$APP_PATH/tsconfig.json" || true
done

cat > "$FR/apps/web/components/ClientWrappers.tsx" <<'EOF'
"use client";

import dynamic from "next/dynamic";

export const LazyWeChatServiceWidget = dynamic(
  () => import("./WeChatServiceWidget").then((m) => m.WeChatServiceWidget),
  { ssr: false }
);

export const LazyAIAssistantLauncher = dynamic(
  () => import("./AIAssistantLauncher").then((m) => m.AIAssistantLauncher),
  { ssr: false }
);
EOF

echo "== All frontends patched =="
echo "Now run: cd $FR && pnpm --filter web run build"