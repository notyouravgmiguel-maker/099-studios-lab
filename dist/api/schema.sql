-- 099 Studios Lab — MySQL Schema
-- Auto-applied by public/api/lib.php when db_name is configured in 099-data/config.php,
-- or import manually via phpMyAdmin on cPanel.

CREATE TABLE IF NOT EXISTS lab_store (
  store_key VARCHAR(64) NOT NULL PRIMARY KEY,
  store_value LONGTEXT NOT NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lab_inquiries (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  created_at DATETIME NOT NULL,
  name VARCHAR(120) NOT NULL,
  contact VARCHAR(180) NOT NULL,
  channel ENUM('email', 'whatsapp') NOT NULL DEFAULT 'email',
  project_type VARCHAR(60) NOT NULL,
  message TEXT NOT NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  emailed TINYINT(1) NOT NULL DEFAULT 0,
  INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
