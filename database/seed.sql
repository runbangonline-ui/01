-- Seed data for RBJT Global commerce demo

-- Demo users (passwords hashed with Node.js crypto.scryptSync)
INSERT INTO users (email, password_hash) VALUES
  ('zzgfdsa', '38ebd01761b0c2d9d37c6b24c52e07f5:05d41a17d88520b503fc38b2b3eaa2272dc6e0cae512e3ee866afd3daf197f41023b4fbb79b29a24938386d484e259763e3e23e7e56a5d0cbb7fb51fc49b10cd'),
  ('demo@rbjt.com', '6d3a5a8bb3ec1742bb3136fda1e52910:0ea610cafb1425c1dc0cad1c97ac5686b2bde8968088792bb918243233a5964d1c17d84423263c4dff2ca82b6cc18b3cf452ca3629ad8013e227b3d60e89c227')
ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash);

-- Product catalog with required fields
INSERT INTO products (sku, name, price, stock, package_spec, location) VALUES
  ('RBJT-EAR-001', 'Smart Translation Earbuds', 129.00, 120, '1 pair + charging case', 'Shanghai CN'),
  ('RBJT-ROU-002', 'AI Travel Router', 89.00, 85, 'Router + EU/US/UK plugs', 'Shenzhen CN'),
  ('RBJT-POW-003', 'Travel Power Bank 65W', 79.00, 140, '20,000mAh / 65W USB-C', 'Hong Kong CN'),
  ('RBJT-ADP-004', 'Global Power Adapter', 39.00, 200, 'US/EU/UK/AU all-in-one', 'Singapore SG'),
  ('RBJT-MON-005', 'Portable 4K Monitor', 229.00, 75, '15.6" panel + sleeve', 'Los Angeles US')
ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price), stock = VALUES(stock), package_spec = VALUES(package_spec), location = VALUES(location);

-- Example paid order for demo account (shows full lifecycle)
INSERT INTO orders (order_no, user_id, total_amount, status)
SELECT 'RBJT-DEMO-ORDER', u.id, 218.00, 'Paid' FROM users u WHERE u.email = 'demo@rbjt.com'
ON DUPLICATE KEY UPDATE total_amount = VALUES(total_amount), status = VALUES(status);

INSERT INTO order_items (order_id, product_id, quantity, price)
SELECT o.id, p.id, 1, p.price
FROM orders o
JOIN users u ON o.user_id = u.id AND u.email = 'demo@rbjt.com'
JOIN products p ON p.sku = 'RBJT-EAR-001'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), price = VALUES(price);

INSERT INTO order_items (order_id, product_id, quantity, price)
SELECT o.id, p.id, 1, p.price
FROM orders o
JOIN users u ON o.user_id = u.id AND u.email = 'demo@rbjt.com'
JOIN products p ON p.sku = 'RBJT-ADP-004'
ON DUPLICATE KEY UPDATE quantity = VALUES(quantity), price = VALUES(price);

INSERT INTO payments (order_id, amount, status)
SELECT o.id, o.total_amount, 'Paid'
FROM orders o
JOIN users u ON o.user_id = u.id AND u.email = 'demo@rbjt.com'
ON DUPLICATE KEY UPDATE amount = VALUES(amount), status = VALUES(status);
