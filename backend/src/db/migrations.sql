--- DATE: 2026-06-22
--- MIGRATION-01: Add notify_on_assign column to users table

ALTER TABLE users
  ADD COLUMN IF NOT EXISTS notify_on_assign BOOLEAN NOT NULL DEFAULT TRUE;
