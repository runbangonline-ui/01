-- Sample seed data for RBJT Global
TRUNCATE TABLE product_attributes;
TRUNCATE TABLE product_images;
TRUNCATE TABLE product_translations;
TRUNCATE TABLE products;
TRUNCATE TABLE categories;

INSERT INTO categories (id, parent_id, slug, sort) VALUES
  (1, NULL, 'electronics', 1),
  (2, 1, 'mobile-devices', 2),
  (3, NULL, 'industrial', 3);

INSERT INTO products (id, sku, slug, default_lang, price, stock, status, category_id, created_at, updated_at) VALUES
  (101, 'RBJT-PHONE-01', 'atlas-phone', 'en', 499.00, 120, 'active', 2, NOW(), NOW()),
  (102, 'RBJT-ROUTER-02', 'voyager-router', 'en', 189.00, 80, 'active', 1, NOW(), NOW()),
  (103, 'RBJT-PUMP-03', 'nova-pump', 'en', 1299.00, 15, 'draft', 3, NOW(), NOW());

INSERT INTO product_translations (product_id, lang, title, description, features) VALUES
  (101, 'en', 'Atlas Smartphone', 'Flagship 5G smartphone with global bands.', JSON_ARRAY('6.7" AMOLED display', 'Triple-lens camera', 'Dual SIM international')), 
  (101, 'zh', 'Atlas 智能手机', '支持全球频段的旗舰 5G 手机。', JSON_ARRAY('6.7英寸AMOLED屏', '三摄像头', '双卡国际')), 
  (101, 'es', 'Atlas Teléfono Inteligente', 'Teléfono 5G insignia con bandas globales.', JSON_ARRAY('Pantalla AMOLED 6.7"', 'Cámara triple', 'Dual SIM internacional')),
  (102, 'en', 'Voyager Wi-Fi Router', 'Dual-WAN router built for cross-border offices.', JSON_ARRAY('Wi-Fi 6', 'SD-WAN ready', 'Cloud management')),
  (102, 'zh', 'Voyager 无线路由器', '为跨境办公室打造的双WAN路由。', JSON_ARRAY('Wi-Fi 6', 'SD-WAN', '云管理')),
  (103, 'en', 'Nova Industrial Pump', 'High-pressure pump for manufacturing lines.', JSON_ARRAY('Stainless steel', 'Remote monitoring', 'CE certified')),
  (103, 'es', 'Nova Bomba Industrial', 'Bomba de alta presión para líneas de fabricación.', JSON_ARRAY('Acero inoxidable', 'Monitoreo remoto', 'Certificación CE'));

INSERT INTO product_images (product_id, url, sort) VALUES
  (101, 'https://cdn.rbjtglobal.com/products/atlas-phone/main.jpg', 1),
  (101, 'https://cdn.rbjtglobal.com/products/atlas-phone/side.jpg', 2),
  (102, 'https://cdn.rbjtglobal.com/products/voyager-router/front.jpg', 1),
  (103, 'https://cdn.rbjtglobal.com/products/nova-pump/hero.jpg', 1),
  (103, 'https://cdn.rbjtglobal.com/products/nova-pump/control.jpg', 2);

INSERT INTO product_attributes (product_id, attr_key, attr_value) VALUES
  (101, 'color', 'graphite'),
  (101, 'memory', '256GB'),
  (102, 'ports', '4x LAN'),
  (102, 'warranty', '3 years'),
  (103, 'material', 'SS316'),
  (103, 'capacity', '120L/min');
