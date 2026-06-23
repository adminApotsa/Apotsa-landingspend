-- packages/db/migrations/0011_admin_panel_company_fields.sql
-- Adds admin-panel-redesign company fields: industry, plan tier / billing
-- display fields, and a trial/active status. Idempotent so it is safe to
-- re-run.

ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS industry text,
  ADD COLUMN IF NOT EXISTS company_size integer,
  ADD COLUMN IF NOT EXISTS country text DEFAULT 'India',
  ADD COLUMN IF NOT EXISTS timezone text DEFAULT 'Asia/Kolkata',
  ADD COLUMN IF NOT EXISTS currency text DEFAULT 'INR',
  ADD COLUMN IF NOT EXISTS slug text,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS plan_employee_limit integer,
  ADD COLUMN IF NOT EXISTS mrr integer,
  ADD COLUMN IF NOT EXISTS renewal_date date;

CREATE UNIQUE INDEX IF NOT EXISTS companies_slug_unique_idx ON companies (slug) WHERE slug IS NOT NULL;
