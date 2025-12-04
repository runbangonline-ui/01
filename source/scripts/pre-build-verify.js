#!/usr/bin/env node
/*
 * Build Guard v1 — non-blocking checks to surface template pollution and missing imports
 */
const fs = require("fs");
const path = require("path");

const projectRoot = path.resolve(__dirname, "..");
const webAppDir = path.join(projectRoot, "apps", "web");
const appSourceDir = path.join(webAppDir, "app");

const aliasMap = {
  "@": path.join(webAppDir, "app"),
  "@/app": path.join(webAppDir, "app"),
  "@/components": path.join(webAppDir, "app/components"),
  "@/lib": path.join(webAppDir, "lib"),
  "@/types": path.join(webAppDir, "types"),
};

const bannedTokens = ["fake", "mock", "demo"];
const sourceExtensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  return entries.flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(fullPath);
    return fullPath;
  });
}

function parseImports(contents) {
  const matches = contents.matchAll(/import[^"'`]+["'`]([^"'`]+)["'`]/g);
  return Array.from(matches, (m) => m[1]).filter(Boolean);
}

function resolveAlias(specifier) {
  const matchingKey = Object.keys(aliasMap)
    .sort((a, b) => b.length - a.length)
    .find((key) => specifier === key || specifier.startsWith(`${key}/`));
  if (!matchingKey) return null;

  const aliasTarget = aliasMap[matchingKey];
  const remainder = specifier.slice(matchingKey.length).replace(/^\//, "");
  return path.join(aliasTarget, remainder);
}

function fileCandidateExists(resolvedPath) {
  if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isFile()) return true;

  for (const ext of sourceExtensions) {
    if (fs.existsSync(`${resolvedPath}${ext}`)) return true;
  }

  if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isDirectory()) {
    for (const ext of sourceExtensions) {
      if (fs.existsSync(path.join(resolvedPath, `index${ext}`))) return true;
    }
  }

  return false;
}

function checkImports(filePath) {
  const contents = fs.readFileSync(filePath, "utf8");
  const imports = parseImports(contents);
  const missing = [];

  imports.forEach((spec) => {
    if (spec.includes("${")) return;

    const baseDir = path.dirname(filePath);
    let resolved = null;

    if (spec.startsWith(".")) {
      resolved = path.resolve(baseDir, spec);
    } else {
      resolved = resolveAlias(spec);
    }

    if (!resolved) return;
    if (!fileCandidateExists(resolved)) {
      missing.push(spec);
    }
  });

  return missing;
}

function main() {
  const files = walk(appSourceDir).filter((file) => sourceExtensions.some((ext) => file.endsWith(ext)));
  const warnings = [];

  files.forEach((file) => {
    const missing = checkImports(file);
    if (missing.length) {
      warnings.push(
        `Missing import targets in ${path.relative(projectRoot, file)} -> ${missing.join(", ")}`,
      );
    }
  });

  const bannedFiles = walk(appSourceDir).filter((file) =>
    bannedTokens.some((token) => path.basename(file).toLowerCase().includes(token)),
  );
  if (bannedFiles.length) {
    warnings.push(
      `Template pollution check: remove fake/mock/demo artifacts -> ${bannedFiles
        .map((f) => path.relative(projectRoot, f))
        .join(", ")}`,
    );
  }

  if (!warnings.length) {
    console.log("[pre-build-verify] All checks passed (non-blocking).");
    return;
  }

  console.warn("[pre-build-verify] Non-blocking warnings detected:");
  warnings.forEach((warning) => console.warn(` - ${warning}`));
}

main();
