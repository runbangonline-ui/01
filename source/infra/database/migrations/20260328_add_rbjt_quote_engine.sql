-- RBJT 自动报价系统 V1（整合版）
-- 目标：支持外贸询盘在分钟级生成可追溯报价

CREATE TABLE IF NOT EXISTS quote_templates (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  template_code VARCHAR(64) NOT NULL UNIQUE,
  template_name VARCHAR(128) NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  profit_rate DECIMAL(8,4) NOT NULL DEFAULT 0.1200,
  tax_rate DECIMAL(8,4) NOT NULL DEFAULT 0.1300,
  management_rate DECIMAL(8,4) NOT NULL DEFAULT 0.0500,
  finance_rate DECIMAL(8,4) NOT NULL DEFAULT 0.0200,
  fallback_shipping_usd DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS shipping_lanes (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  lane_code VARCHAR(64) NOT NULL UNIQUE,
  origin_country CHAR(2) NOT NULL,
  destination_country CHAR(2) NOT NULL,
  incoterm ENUM('EXW','FOB','CIF','DDP') NOT NULL,
  eta_days SMALLINT UNSIGNED NOT NULL,
  unit ENUM('kg','cbm','container') NOT NULL DEFAULT 'kg',
  unit_price_usd DECIMAL(12,4) NOT NULL,
  min_charge_usd DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  fuel_surcharge_rate DECIMAL(8,4) NOT NULL DEFAULT 0.0000,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_lane_country_incoterm (origin_country, destination_country, incoterm)
);

CREATE TABLE IF NOT EXISTS quote_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_no VARCHAR(64) NOT NULL UNIQUE,
  customer_name VARCHAR(128) NOT NULL,
  customer_email VARCHAR(128) NOT NULL,
  destination_country CHAR(2) NOT NULL,
  incoterm ENUM('EXW','FOB','CIF','DDP') NOT NULL,
  exchange_rate_to_usd DECIMAL(12,6) NOT NULL DEFAULT 1.000000,
  quote_currency CHAR(3) NOT NULL DEFAULT 'USD',
  expected_order_date DATE NULL,
  status ENUM('draft','calculated','approved','sent','expired') NOT NULL DEFAULT 'draft',
  remarks VARCHAR(500) NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_quote_requests_customer_email (customer_email),
  KEY idx_quote_requests_status (status)
);

CREATE TABLE IF NOT EXISTS quote_request_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quote_request_id BIGINT UNSIGNED NOT NULL,
  product_sku VARCHAR(64) NOT NULL,
  product_name VARCHAR(255) NOT NULL,
  quantity INT UNSIGNED NOT NULL,
  unit_cost_usd DECIMAL(12,4) NOT NULL,
  weight_kg DECIMAL(12,3) NOT NULL DEFAULT 0.000,
  volume_cbm DECIMAL(12,4) NOT NULL DEFAULT 0.0000,
  carton_count INT UNSIGNED NOT NULL DEFAULT 0,
  custom_markup_rate DECIMAL(8,4) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_quote_items_quote_request (quote_request_id)
);

CREATE TABLE IF NOT EXISTS quote_results (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quote_request_id BIGINT UNSIGNED NOT NULL,
  template_id BIGINT UNSIGNED NULL,
  lane_id BIGINT UNSIGNED NULL,
  currency CHAR(3) NOT NULL DEFAULT 'USD',
  product_cost_usd DECIMAL(14,2) NOT NULL,
  shipping_cost_usd DECIMAL(14,2) NOT NULL,
  management_cost_usd DECIMAL(14,2) NOT NULL,
  finance_cost_usd DECIMAL(14,2) NOT NULL,
  tax_cost_usd DECIMAL(14,2) NOT NULL,
  subtotal_usd DECIMAL(14,2) NOT NULL,
  profit_amount_usd DECIMAL(14,2) NOT NULL,
  quote_total_usd DECIMAL(14,2) NOT NULL,
  quote_total_local DECIMAL(14,2) NOT NULL,
  avg_unit_price_local DECIMAL(14,4) NOT NULL,
  formula_snapshot JSON NOT NULL,
  calculated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  KEY idx_quote_results_request (quote_request_id),
  KEY idx_quote_results_calculated_at (calculated_at)
);
