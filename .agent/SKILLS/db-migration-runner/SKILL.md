# SKILL.md — DB Migration Runner

**Skill:** `db-migration-runner`
**Scope:** Creating and running PostgreSQL database migrations in TerraLens
**Trigger:** Any time a database table or column needs to be created, modified, or dropped

> Before using this skill, confirm you have read:
> - `.agents/rules/architecture.md` (Section 4 — Database Schema)
> - `.agents/rules/security.md` (Section 10 — Database Security)

---

## When to Use This Skill

Use this skill whenever you are asked to:
- Create a new database table
- Add, modify, or remove a column from an existing table
- Add an index to a table
- Add or modify a constraint (CHECK, UNIQUE, FK)
- Seed the database with initial/reference data
- Roll back a migration

---

## Migration System Overview

TerraLens uses **Drizzle ORM** with **numbered SQL migration files** stored in `lib/db/migrations/`.
Migrations can be written as SQL files or generated via Drizzle's migration system.
Migrations run in order and are never edited after they have been run in any environment.

> **Note:** The application uses two database users:
> - **App user** — SELECT, INSERT, UPDATE, DELETE only (no DDL permissions)
> - **Migration user** — full DDL permissions (used only for running migrations)

```
lib/db/migrations/
├── 001_create_users.sql
├── 002_create_clients.sql
├── 003_create_reports.sql
├── 004_create_photos.sql
├── 005_create_report_versions.sql
├── 006_add_indexes.sql
└── 007_add_photos_sort_order_index.sql
```

---

## Step 1 — Determine the Migration Number

Before creating a migration file:
1. List existing files in `lib/db/migrations/`
2. Take the highest number and increment by 1
3. Use zero-padded three-digit numbering: `001`, `002`, `007`, `042`

**Never reuse a migration number.** If a migration was run in error, write a new
migration to reverse it — do not edit the original.

---

## Step 2 — Name the Migration File

```
{number}_{verb}_{description}.sql
```

| Verb | Use For |
|---|---|
| `create` | New table |
| `add` | New column, index, or constraint |
| `drop` | Remove table or column |
| `alter` | Change column type or constraint |
| `rename` | Rename table or column |
| `seed` | Insert reference/initial data |

**Examples:**
```
001_create_users.sql
004_create_photos.sql
007_add_photos_sort_order_index.sql
009_add_reports_archived_at.sql
011_drop_reports_old_status.sql
```

---

## Step 3 — Write the Migration File

Every migration file must contain:
1. A header comment describing what the migration does and why
2. The SQL statements
3. A rollback comment block showing how to reverse the migration

### When to Use Raw SQL vs Drizzle Generate

| Approach | Use When |
|---|---|
| **Raw SQL** | Complex data transforms, custom indexes, multi-step operations |
| **Drizzle generate** | Simple schema changes that match Drizzle schema.ts changes |

> **Note:** In this project, migrations are written as raw SQL files and stored in `lib/db/migrations/`. Use Drizzle's migration generation primarily for reflecting changes made to `lib/db/schema.ts` during development.

```sql
-- ============================================================================
-- Migration: 007_add_photos_sort_order_index.sql
-- Description: Add index on photos.sort_order to improve report preview
--              ordering performance as photo count grows.
-- Date: April 2026
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_photos_sort_order
  ON photos(report_id, sort_order);

-- ============================================================================
-- ROLLBACK (run manually if this migration needs to be reversed):
-- DROP INDEX IF EXISTS idx_photos_sort_order;
-- ============================================================================
```

---

## Step 4 — Migration Patterns by Operation

Always preview the current state before creating a migration:

```bash
# Check current tables
psql $DATABASE_URL -c "\dt"

# Check specific table schema
psql $DATABASE_URL -c "\d reports"

# Check existing indexes
psql $DATABASE_URL -c "\di"

# Check current migration files
ls -la lib/db/migrations/
```

```sql
-- Verify table exists before adding columns
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_name = 'reports'
) as reports_exists;

-- Check column before altering
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'photos' AND column_name = 'category';
```

### Creating a New Table

```sql
-- 008_create_audit_logs.sql

CREATE TABLE IF NOT EXISTS audit_logs (
  log_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  action      VARCHAR(100) NOT NULL,
  resource    VARCHAR(100) NOT NULL,
  resource_id UUID,
  created_at  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
```

**Table Rules:**
- Always use `UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- Always include `created_at TIMESTAMP NOT NULL DEFAULT NOW()`
- Foreign keys always use `ON DELETE CASCADE` (child deleted with parent) or
  `ON DELETE RESTRICT` (parent cannot be deleted while children exist) — choose deliberately
- Use `IF NOT EXISTS` on CREATE to make migrations idempotent
- Add indexes for all foreign key columns and all columns used in WHERE clauses

### Adding a Column

```sql
-- 009_add_reports_archived_at.sql

ALTER TABLE reports
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMP;

-- Add index if column will be filtered on
CREATE INDEX IF NOT EXISTS idx_reports_archived_at ON reports(archived_at)
  WHERE archived_at IS NOT NULL;
```

### Adding a CHECK Constraint

```sql
-- 010_add_photos_file_size_constraint.sql

ALTER TABLE photos
  ADD CONSTRAINT chk_photos_file_size
  CHECK (file_size > 0 AND file_size <= 10485760); -- 10MB max in bytes
```

### Renaming a Column (Backwards-Compatible Pattern)

```sql
-- 011_rename_reports_closing_to_remarks.sql

-- Step 1: Add new column
ALTER TABLE reports ADD COLUMN IF NOT EXISTS closing_remarks TEXT;

-- Step 2: Copy data
UPDATE reports SET closing_remarks = closing WHERE closing IS NOT NULL;

-- Step 3: Drop old column (only after confirming app code is updated)
ALTER TABLE reports DROP COLUMN IF EXISTS closing;
```

Never rename a column in a single step in production — use the three-step pattern above.

### Dropping a Table or Column
```sql
-- 012_drop_legacy_tags_table.sql

-- Always drop indexes first, then the table
DROP INDEX IF EXISTS idx_tags_report_id;
DROP TABLE IF EXISTS tags;
```

**Warning:** Dropping is irreversible in production. Always verify the column or table
is no longer referenced in any application code before running this migration.

### Data Transformation
```sql
-- 013_migrate_photos_category_to_enum.sql

-- Step 1: Add new column with proper enum constraint
ALTER TABLE photos
  ADD COLUMN IF NOT EXISTS category_new VARCHAR(50)
  CHECK (category_new IN ('crop_health','boundary_marker','erosion','infrastructure_damage'));

-- Step 2: Migrate data (handle case variations)
UPDATE photos SET category_new = LOWER(category::VARCHAR)
  WHERE category IS NOT NULL;

-- Step 3: Verify row counts before swap
DO $$ BEGIN
  IF (SELECT COUNT(*) FROM photos WHERE category IS NULL) != 
     (SELECT COUNT(*) FROM photos WHERE category_new IS NULL) THEN
    RAISE EXCEPTION 'Data mismatch: counts do not match';
  END IF;
END $$;

-- Step 4: Swap columns (only after verification)
ALTER TABLE photos DROP COLUMN IF EXISTS category;
ALTER TABLE photos RENAME COLUMN category_new TO category;
```

### Seeding Reference Data
```sql
-- 014_seed_categories.sql

-- This migration inserts the four fixed category tags
-- No rollback needed — categories are fixed by PRD, never dropped

INSERT INTO categories (category_id, label, value, description) VALUES
  (gen_random_uuid(), 'Crop Health', 'crop_health', 'Vegetation condition, drought, pests, disease'),
  (gen_random_uuid(), 'Boundary Marker', 'boundary_marker', 'Fencing, posts, hedgerows, land edges'),
  (gen_random_uuid(), 'Erosion', 'erosion', 'Soil degradation, runoff, gullying'),
  (gen_random_uuid(), 'Infrastructure Damage', 'infrastructure_damage', 'Roads, irrigation, buildings, drainage')
ON CONFLICT (value) DO NOTHING;
```

---

## Step 5 — Full TerraLens Schema Reference

This is the canonical schema. All migrations must be consistent with this structure.
New migrations must not contradict these column names, types, or constraints.

```sql
-- users
CREATE TABLE users (
  user_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(255) NOT NULL,
  organisation  VARCHAR(255),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW(),
  last_login    TIMESTAMP
);

-- clients
CREATE TABLE clients (
  client_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
  client_name   VARCHAR(255) NOT NULL,
  contact_email VARCHAR(255),
  created_at    TIMESTAMP NOT NULL DEFAULT NOW()
);

-- reports
CREATE TABLE reports (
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

-- photos
CREATE TABLE photos (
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

-- report_versions
CREATE TABLE report_versions (
  version_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id      UUID NOT NULL REFERENCES reports(report_id) ON DELETE CASCADE,
  version_number INTEGER NOT NULL,
  snapshot_json  JSONB NOT NULL,
  pdf_url        VARCHAR(1024),
  created_at     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_reports_user_id      ON reports(user_id);
CREATE INDEX idx_reports_client_id    ON reports(client_id);
CREATE INDEX idx_photos_report_id     ON photos(report_id);
CREATE INDEX idx_clients_user_id      ON clients(user_id);
CREATE INDEX idx_report_versions_report_id ON report_versions(report_id);

-- categories (seed data — fixed by PRD)
CREATE TABLE IF NOT EXISTS categories (
  category_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  label        VARCHAR(100) NOT NULL,
  value        VARCHAR(50) UNIQUE NOT NULL,
  description TEXT,
  created_at   TIMESTAMP NOT NULL DEFAULT NOW()
);
```

---

## Step 6 — Running Migrations

### Development
```bash
# Run all pending migrations (using psql directly)
psql $DATABASE_URL -f lib/db/migrations/008_create_audit_logs.sql

# Or using Drizzle CLI (recommended)
npx drizzle-kit push
npm run db:migrate
```

### Production
- Migrations run as part of the deployment pipeline — never run manually in production
- Use the **migration user** (separate from the app DB user) who has DDL permissions
- Always run against a staging environment first
- Take a database backup before running any destructive migration (DROP, ALTER TYPE)

---

## Migration Rules (Non-Negotiable)

- **Never edit a migration file** after it has been run in any environment
- **Never use `DROP` in a migration** without explicit approval and a backup confirmed
- **Always use `IF NOT EXISTS` / `IF EXISTS`** to make migrations idempotent
- **Always include a ROLLBACK comment block** in the migration file
- **Never use raw string interpolation** in migration SQL — parameterise where values are dynamic
- **Always add indexes** for foreign key columns and frequently filtered columns
- **Never store plaintext secrets** in seed migrations — use environment variables
- **Migrations are append-only** — new changes always get a new file

---

## Migration Checklist

- [ ] Migration number is the next sequential number in `lib/db/migrations/`
- [ ] File name follows `{number}_{verb}_{description}.sql` convention
- [ ] Header comment describes what the migration does and why
- [ ] `IF NOT EXISTS` / `IF EXISTS` used for idempotency
- [ ] Rollback block included as a comment
- [ ] Indexes added for all new FK columns and filtered columns
- [ ] CHECK constraints added for enum-like columns
- [ ] Schema reference (Step 5) consulted — no contradictions introduced
- [ ] Current schema verified with `\d` commands before writing migration
- [ ] Data counts verified before data migration swaps
- [ ] Migration tested in development before staging
- [ ] No secrets or plaintext passwords in any migration file

---

*TerraLens — skills/db-migration-runner/SKILL.md v2.0 — April 2026*
