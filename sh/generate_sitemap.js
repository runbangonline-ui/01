#!/usr/bin/env node

/**
 * RBJT Global – Auto Sitemap Generator (DB → Sitemap)
 * 多语言 / 大厂级 / 带 hreflang / 自动分片
 */

import fs from "fs";
import mysql from "mysql2/promise";

const BASE_URL = "https://rbjtglobal.com";
const OUTPUT_DIR = "/srv/prod-active/release/web";

const LANGS = ["en", "zh", "es", "fr", "de", "ar", "pt", "ko", "ja"]; // 已启用语言

// 连接数据库
const db = await mysql.createConnection({
  host: "127.0.0.1",
  user: "root",
  password: "你的密码",
  database: "rbjt",
});

console.log("➡ Fetching products from DB...");

// 只取 active=1 的产品
const [rows] = await db.execute(`
  SELECT id, slug, updated_at
  FROM products
  WHERE is_active = 1
  ORDER BY updated_at DESC
`);

console.log(`➡ Loaded ${rows.length} products`);

// 每个 language 的分片
const MAX_ITEMS = 10000;

function chunk(arr, size) {
  return Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );
}

let sitemapIndexEntries = [];

for (const lang of LANGS) {
  const chunks = chunk(rows, MAX_ITEMS);

  chunks.forEach((chunk, idx) => {
    const filename = `sitemap-products-${lang}-${idx + 1}.xml`;
    const filepath = `${OUTPUT_DIR}/${filename}`;

    console.log(`➡ Generating ${filename} (${chunk.length} items)`);

    let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
    xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n`;
    xml += `        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n`;

    chunk.forEach((p) => {
      xml += `  <url>\n`;
      xml += `    <loc>${BASE_URL}/${lang}/product/${p.slug}</loc>\n`;

      // 多语言 hreflang
      LANGS.forEach((l) => {
        xml += `    <xhtml:link rel="alternate" hreflang="${l}" href="${BASE_URL}/${l}/product/${p.slug}"/>\n`;
      });

      xml += `    <xhtml:link rel="alternate" hreflang="x-default" href="${BASE_URL}/en/product/${p.slug}"/>\n`;
      xml += `    <lastmod>${new Date(p.updated_at).toISOString()}</lastmod>\n`;
      xml += `  </url>\n`;
    });

    xml += `</urlset>\n`;

    fs.writeFileSync(filepath, xml);
    sitemapIndexEntries.push(filename);
  });
}


// 生成 sitemap-index.xml
console.log("➡ Generating sitemap-index.xml...");
let indexXml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
indexXml += `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

sitemapIndexEntries.forEach((f) => {
  indexXml += `  <sitemap>\n`;
  indexXml += `    <loc>${BASE_URL}/${f}</loc>\n`;
  indexXml += `    <lastmod>${new Date().toISOString()}</lastmod>\n`;
  indexXml += `  </sitemap>\n`;
});

indexXml += `</sitemapindex>\n`;

fs.writeFileSync(`${OUTPUT_DIR}/sitemap-index.xml`, indexXml);

console.log("✔ Sitemap generation complete.");
