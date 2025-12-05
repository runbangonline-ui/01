-- RBJT Global product database schema
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  parent_id BIGINT NULL,
  slug VARCHAR(255),
  sort INT
);

CREATE TABLE IF NOT EXISTS products (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  sku VARCHAR(100),
  slug VARCHAR(255) UNIQUE,
  default_lang VARCHAR(10) DEFAULT 'en',
  price DECIMAL(10,2),
  stock INT,
  status ENUM('active','draft','archived'),
  category_id BIGINT,
  created_at DATETIME,
  updated_at DATETIME
);

CREATE TABLE IF NOT EXISTS product_translations (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT,
  lang VARCHAR(10),
  title VARCHAR(255),
  description TEXT,
  features JSON
);

CREATE TABLE IF NOT EXISTS product_images (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT,
  url VARCHAR(500),
  sort INT
);

CREATE TABLE IF NOT EXISTS product_attributes (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  product_id BIGINT,
  attr_key VARCHAR(255),
  attr_value VARCHAR(255)
);
