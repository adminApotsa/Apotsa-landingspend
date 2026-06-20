-- HRMS per-tenant module config (Settings → Modules). Applied directly via
-- DATABASE_URL. Idempotent. Drizzle definitions live in packages/db/hr-schema.ts.
-- No row = both modules enabled (default), so existing companies need no backfill.

CREATE TABLE IF NOT EXISTS hr_module_config (
  company_id text PRIMARY KEY REFERENCES companies(id),
  helpdesk_enabled boolean NOT NULL DEFAULT true,
  recruitment_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
