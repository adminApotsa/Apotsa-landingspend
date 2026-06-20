-- HRMS leave & holidays: leave types, per-employee balances, requests, and a
-- company holiday list. Applied directly via DATABASE_URL. Idempotent.
-- Drizzle definitions live in packages/db/hr-schema.ts.

DO $$ BEGIN
  CREATE TYPE leave_request_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS leave_types (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  code text,
  annual_quota_days real NOT NULL DEFAULT 0,
  carry_forward_limit_days real NOT NULL DEFAULT 0,
  is_paid boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leave_types_company_id_idx ON leave_types(company_id);

CREATE TABLE IF NOT EXISTS leave_balances (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  leave_type_id text NOT NULL REFERENCES leave_types(id),
  year integer NOT NULL,
  allocated_days real NOT NULL DEFAULT 0,
  used_days real NOT NULL DEFAULT 0,
  carried_forward_days real NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS leave_balances_user_type_year_idx ON leave_balances(user_id, leave_type_id, year);
CREATE INDEX IF NOT EXISTS leave_balances_company_id_idx ON leave_balances(company_id);

CREATE TABLE IF NOT EXISTS leave_requests (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  leave_type_id text NOT NULL REFERENCES leave_types(id),
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_days real NOT NULL,
  reason text,
  status leave_request_status NOT NULL DEFAULT 'pending',
  reviewed_by_id text REFERENCES users(id),
  reviewed_at timestamptz,
  review_comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS leave_requests_company_id_idx ON leave_requests(company_id);
CREATE INDEX IF NOT EXISTS leave_requests_user_id_idx ON leave_requests(user_id);
CREATE INDEX IF NOT EXISTS leave_requests_status_idx ON leave_requests(company_id, status);

CREATE TABLE IF NOT EXISTS holidays (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  date date NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS holidays_company_id_idx ON holidays(company_id);
CREATE UNIQUE INDEX IF NOT EXISTS holidays_company_date_name_idx ON holidays(company_id, date, name);
