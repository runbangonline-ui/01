-- Improve product lookup performance
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_product_translations_lang ON product_translations (product_id, lang);
