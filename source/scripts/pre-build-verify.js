#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");

const requiredFiles = [
  path.join(projectRoot, "apps/web/app/seo/siteMetadata.ts"),
  path.join(projectRoot, "apps/web/app/lib/server/product-api.ts"),
];

const missing = requiredFiles.filter((filePath) => !fs.existsSync(filePath));

if (missing.length) {
  console.error("[pre-build-verify] Missing required modules:");
  missing.forEach((item) => console.error(" -", path.relative(projectRoot, item)));
  process.exit(1);
}

if (!process.env.NEXT_PUBLIC_BFF_URL) {
  console.warn("[pre-build-verify] Warning: NEXT_PUBLIC_BFF_URL is not set. Using live APIs will fail.");
}

console.log("[pre-build-verify] All required modules are present.");
