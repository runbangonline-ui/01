CREATE TABLE customers (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  country_region TEXT NOT NULL,
  contact_person TEXT,
  whatsapp TEXT,
  email TEXT,
  customer_source TEXT,
  customer_level TEXT NOT NULL,
  currency TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  trade_term TEXT NOT NULL,
  target_profit_rate REAL NOT NULL DEFAULT 0.15,
  special_discount_rate REAL NOT NULL DEFAULT 0,
  notes TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE products (
  id TEXT PRIMARY KEY,
  product_category TEXT NOT NULL,
  product_name TEXT NOT NULL,
  sku TEXT NOT NULL,
  spec_model TEXT,
  material TEXT,
  size TEXT,
  color TEXT,
  process TEXT,
  base_cost REAL NOT NULL,
  package_cost REAL NOT NULL,
  labor_cost REAL NOT NULL,
  overhead_cost REAL NOT NULL,
  domestic_freight REAL NOT NULL,
  international_freight REAL NOT NULL,
  moq INTEGER NOT NULL,
  tier_rules_json TEXT NOT NULL,
  optional_addons TEXT,
  notes TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE product_pricing_rules (
  id TEXT PRIMARY KEY,
  product_category TEXT NOT NULL,
  customer_level TEXT NOT NULL,
  profit_rate REAL NOT NULL,
  min_quote_rate REAL NOT NULL,
  sample_order_rate REAL NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE freight_rules (
  id TEXT PRIMARY KEY,
  region TEXT NOT NULL,
  trade_term TEXT NOT NULL,
  fee_per_kg REAL NOT NULL,
  min_fee REAL NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE payment_rules (
  id TEXT PRIMARY KEY,
  payment_method TEXT NOT NULL,
  risk_factor REAL NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE quote_orders (
  id TEXT PRIMARY KEY,
  quote_no TEXT NOT NULL,
  customer_id TEXT NOT NULL,
  currency TEXT NOT NULL,
  trade_term TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT NOT NULL,
  subtotal_cost REAL NOT NULL,
  total_freight REAL NOT NULL,
  total_risk_cost REAL NOT NULL,
  total_profit REAL NOT NULL,
  final_amount REAL NOT NULL,
  recommended_amount REAL NOT NULL,
  floor_warning INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE quote_order_items (
  id TEXT PRIMARY KEY,
  quote_order_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  process_fee REAL NOT NULL,
  tooling_fee REAL NOT NULL,
  plate_fee REAL NOT NULL,
  package_upgrade_fee REAL NOT NULL,
  manual_adjust_amount REAL NOT NULL,
  line_cost REAL NOT NULL,
  line_quote_amount REAL NOT NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE system_params (
  id TEXT PRIMARY KEY,
  param_key TEXT NOT NULL UNIQUE,
  param_value TEXT NOT NULL,
  description TEXT,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE operation_logs (
  id TEXT PRIMARY KEY,
  module TEXT NOT NULL,
  action TEXT NOT NULL,
  payload TEXT,
  created_at DATETIME NOT NULL
);
