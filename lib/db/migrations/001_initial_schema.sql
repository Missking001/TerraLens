-- ============================================================================
-- Migration: 001_initial_schema.sql
-- Description: Create initial schema for users, clients, reports, photos, 
--              report_versions, and categories.
-- Date: April 2026
-- ============================================================================

-- Users
CREATE TABLE IF NOT EXISTS users (
  user_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(255) NOT NULL,
  organisation  VARCHAR(255),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  last_login    TIMESTAMP
);

-- Clients
CREATE TABLE IF NOT EXISTS clients (
  client_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  client_name   VARCHAR(255) NOT NULL,
  contact_email VARCHAR(255),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Reports
CREATE TABLE IF NOT EXISTS reports (
  report_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id       UUID NOT NULL REFERENCES clients(client_id) ON DELETE RESTRICT,
  user_id         UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  title           VARCHAR(255) NOT NULL,
  template        VARCHAR(50) NOT NULL CHECK (template IN ('agriculture','construction','environmental')),
  survey_date     DATE NOT NULL,
  status          VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','generated','exported')),
  version         INTEGER NOT NULL DEFAULT 1,
  summary         TEXT,
  closing_remarks TEXT,
  created_at      TIMESTAMP NOT NULL DEFAULT NOW(),
  exported_at     TIMESTAMP
);

-- Photos
CREATE TABLE IF NOT EXISTS photos (
  photo_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id      UUID NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  file_name      VARCHAR(255) NOT NULL,
  file_size      INTEGER NOT NULL,
  file_url       VARCHAR(1024) NOT NULL,
  category       VARCHAR(50) CHECK (category IN ('crop_health','boundary_marker','erosion','infrastructure_damage')),
  field_note     VARCHAR(300),
  caption        TEXT,
  finding        TEXT,
  recommendation TEXT,
  sort_order     INTEGER NOT NULL DEFAULT 0,
  status         VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','generated','flagged')),
  uploaded_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Report Versions
CREATE TABLE IF NOT EXISTS report_versions (
  version_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id      UUID NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json  JSONB NOT NULL,
  pdf_url        VARCHAR(1024),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Categories (Reference Data)
CREATE TABLE IF NOT EXISTS categories (
  category_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label        VARCHAR(100) NOT NULL,
  value        VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_reports_user_id      ON reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_client_id    ON reports(client_id);
CREATE INDEX IF NOT EXISTS idx_photos_report_id     ON photos(report_id);
CREATE INDEX IF NOT EXISTS idx_clients_user_id      ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_report_versions_report_id ON report_versions(report_id);

-- ============================================================================
-- ROLLBACK (run manually if this migration needs to be reversed):
-- DROP TABLE IF EXISTS report_versions;
-- DROP TABLE IF EXISTS photos;
-- DROP TABLE IF EXISTS reports;
-- DROP TABLE IF EXISTS clients;
-- DROP TABLE IF EXISTS users;
-- DROP TABLE IF EXISTS categories;
-- ============================================================================
