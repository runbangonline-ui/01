-- 2025-02-10: Convenience indexes for frequently queried columns

ALTER TABLE cart_items
  ADD INDEX idx_cart_user (user_id);

ALTER TABLE orders
  ADD INDEX idx_orders_user (user_id);

ALTER TABLE products
  ADD INDEX idx_products_sku (sku);
