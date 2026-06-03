-- Sales-led conversion: product catalog + per-company entitlements + force-password-change flag.
-- Applied to the app's Supabase project (rtgwajigbaagwzkrajpe) via the Supabase MCP
-- `apply_migration` (migration name: sales_led_products_subscriptions).
-- Idempotent so it is safe to re-run. Drizzle definitions live in packages/db/schema.ts.

DO $$ BEGIN
  CREATE TYPE product_status AS ENUM ('available', 'coming_soon');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE subscription_status AS ENUM ('active', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS products (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  status product_status NOT NULL DEFAULT 'coming_soon',
  deep_link_base text,
  sort_order smallint NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  product_slug text NOT NULL REFERENCES products(slug),
  status subscription_status NOT NULL DEFAULT 'active',
  started_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_company_product_idx ON subscriptions(company_id, product_slug);
CREATE INDEX IF NOT EXISTS subscriptions_company_id_idx ON subscriptions(company_id);

ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password boolean NOT NULL DEFAULT false;

INSERT INTO products (slug, name, description, status, sort_order) VALUES
  ('spend',  'Spend',           'Expenses, approvals, GST reconciliation, and instant UPI reimbursements.', 'available',   1),
  ('cards',  'Corporate Cards', 'Issue, freeze, and reconcile cards from the same policy engine.',          'coming_soon', 2),
  ('crm',    'Employee CRM',    'One employee record across every finance workflow.',                       'coming_soon', 3),
  ('travel', 'Travel',          'Bookings, per-diem, and reimbursements stitched into one trip.',           'coming_soon', 4)
ON CONFLICT (slug) DO NOTHING;
