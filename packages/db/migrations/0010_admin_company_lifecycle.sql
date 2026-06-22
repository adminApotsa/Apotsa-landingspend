-- packages/db/migrations/0010_admin_company_lifecycle.sql
-- Adds company-level soft-delete (deactivatedAt) and a durable, company-
-- independent log for permanent company deletions. Apply manually via the
-- Supabase Dashboard SQL Editor (this project's Supabase account is not
-- MCP-connected). Idempotent so it is safe to re-run.

ALTER TABLE companies ADD COLUMN IF NOT EXISTS deactivated_at timestamptz;

CREATE TABLE IF NOT EXISTS platform_deletion_log (
  id text PRIMARY KEY,
  company_id text NOT NULL,
  company_name text NOT NULL,
  staff_email text NOT NULL,
  row_counts jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
