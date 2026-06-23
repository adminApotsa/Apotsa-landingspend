CREATE TABLE IF NOT EXISTS platform_staff (
  id text PRIMARY KEY,
  email text NOT NULL UNIQUE,
  name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform_settings (
  id text PRIMARY KEY DEFAULT 'default',
  default_country text NOT NULL DEFAULT 'India',
  default_timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  default_currency text NOT NULL DEFAULT 'INR',
  updated_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO platform_settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS platform_audit_log (
  id text PRIMARY KEY,
  staff_email text NOT NULL,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  metadata json,
  created_at timestamptz NOT NULL DEFAULT now()
);
