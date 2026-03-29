-- Quote lead bridge for dual-site intake + Odoo sync outbox

ALTER TABLE quote_requests
  ADD COLUMN customer_whatsapp VARCHAR(64) NULL AFTER customer_email,
  ADD COLUMN source_site VARCHAR(32) NOT NULL DEFAULT 'unknown' AFTER quote_currency,
  ADD COLUMN source_page VARCHAR(255) NULL AFTER source_site,
  ADD COLUMN contact_channel ENUM('email', 'whatsapp', 'both') NOT NULL DEFAULT 'email' AFTER source_page;

CREATE INDEX idx_quote_requests_source_site ON quote_requests (source_site);
CREATE INDEX idx_quote_requests_contact_channel ON quote_requests (contact_channel);

CREATE TABLE IF NOT EXISTS quote_sync_outbox (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  quote_request_id BIGINT UNSIGNED NOT NULL,
  provider ENUM('odoo', 'crm', 'whatsapp') NOT NULL DEFAULT 'odoo',
  payload JSON NOT NULL,
  sync_status ENUM('pending', 'processing', 'success', 'failed') NOT NULL DEFAULT 'pending',
  retry_count SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  last_error VARCHAR(500) NULL,
  synced_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_quote_sync_outbox_status (sync_status, provider),
  KEY idx_quote_sync_outbox_request (quote_request_id)
);
