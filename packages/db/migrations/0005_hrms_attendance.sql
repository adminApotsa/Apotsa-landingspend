-- HRMS attendance: clock in/out + regularization requests.
-- Applied directly via DATABASE_URL. Idempotent. Drizzle definitions live in
-- packages/db/hr-schema.ts.

DO $$ BEGIN
  CREATE TYPE attendance_status AS ENUM ('present', 'half_day', 'absent');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE regularization_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS attendance (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  date date NOT NULL,
  check_in_at timestamptz,
  check_in_latitude real,
  check_in_longitude real,
  check_in_location_id text REFERENCES locations(id),
  check_out_at timestamptz,
  check_out_latitude real,
  check_out_longitude real,
  check_out_location_id text REFERENCES locations(id),
  status attendance_status NOT NULL DEFAULT 'present',
  worked_minutes integer,
  is_regularized boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS attendance_user_id_date_idx ON attendance(user_id, date);
CREATE INDEX IF NOT EXISTS attendance_company_id_date_idx ON attendance(company_id, date);

CREATE TABLE IF NOT EXISTS attendance_regularizations (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  attendance_id text REFERENCES attendance(id),
  date date NOT NULL,
  requested_check_in_at timestamptz,
  requested_check_out_at timestamptz,
  reason text NOT NULL,
  status regularization_status NOT NULL DEFAULT 'pending',
  reviewed_by_id text REFERENCES users(id),
  reviewed_at timestamptz,
  review_comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS attendance_reg_company_id_idx ON attendance_regularizations(company_id);
CREATE INDEX IF NOT EXISTS attendance_reg_user_id_idx ON attendance_regularizations(user_id);
CREATE INDEX IF NOT EXISTS attendance_reg_status_idx ON attendance_regularizations(company_id, status);
