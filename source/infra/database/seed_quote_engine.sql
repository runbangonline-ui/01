-- 初始模板：满足 RBJT 自动报价 V1 开箱即用
INSERT INTO quote_templates (
  template_code, template_name, currency, profit_rate, tax_rate, management_rate, finance_rate, fallback_shipping_usd, enabled
) VALUES
('RBJT_STD_V1', 'RBJT 标准报价模板 V1', 'USD', 0.1200, 0.1300, 0.0500, 0.0200, 180.00, 1)
ON DUPLICATE KEY UPDATE
  template_name=VALUES(template_name),
  currency=VALUES(currency),
  profit_rate=VALUES(profit_rate),
  tax_rate=VALUES(tax_rate),
  management_rate=VALUES(management_rate),
  finance_rate=VALUES(finance_rate),
  fallback_shipping_usd=VALUES(fallback_shipping_usd),
  enabled=VALUES(enabled);

INSERT INTO shipping_lanes (
  lane_code, origin_country, destination_country, incoterm, eta_days, unit, unit_price_usd, min_charge_usd, fuel_surcharge_rate, enabled
) VALUES
('CN-US-CIF-AIR', 'CN', 'US', 'CIF', 8, 'kg', 2.8500, 120.00, 0.0800, 1),
('CN-US-FOB-SEA', 'CN', 'US', 'FOB', 28, 'cbm', 92.0000, 160.00, 0.0600, 1),
('CN-DE-CIF-SEA', 'CN', 'DE', 'CIF', 34, 'cbm', 118.0000, 180.00, 0.0500, 1)
ON DUPLICATE KEY UPDATE
  eta_days=VALUES(eta_days),
  unit=VALUES(unit),
  unit_price_usd=VALUES(unit_price_usd),
  min_charge_usd=VALUES(min_charge_usd),
  fuel_surcharge_rate=VALUES(fuel_surcharge_rate),
  enabled=VALUES(enabled);
