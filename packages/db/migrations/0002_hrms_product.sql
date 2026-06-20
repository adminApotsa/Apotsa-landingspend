-- Register HRMS as a launchable product. Applied directly via DATABASE_URL
-- (the connected Supabase MCP is on a different account — never used for this
-- project's migrations). Idempotent so it is safe to re-run.

INSERT INTO products (slug, name, description, status, sort_order) VALUES
  ('hrms', 'People', 'Employee records, attendance, leave, and payroll.', 'available', 2)
ON CONFLICT (slug) DO NOTHING;
