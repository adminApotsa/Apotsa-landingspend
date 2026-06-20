-- HRMS core data model: org structure + employee profiles.
-- Applied directly via DATABASE_URL (the connected Supabase MCP is on a
-- different account — never used for this project's migrations).
-- Idempotent so it is safe to re-run. Drizzle definitions live in
-- packages/db/hr-schema.ts.

DO $$ BEGIN
  CREATE TYPE employment_type AS ENUM ('full_time', 'part_time', 'contract', 'intern');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE employment_status AS ENUM ('active', 'on_leave', 'resigned', 'terminated');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS legal_entities (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  gstin text,
  pan text,
  registered_address text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS legal_entities_company_id_idx ON legal_entities(company_id);

CREATE TABLE IF NOT EXISTS business_units (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  code text,
  head_user_id text REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS business_units_company_id_idx ON business_units(company_id);

CREATE TABLE IF NOT EXISTS branches (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  legal_entity_id text REFERENCES legal_entities(id),
  name text NOT NULL,
  address text,
  city text,
  state text,
  pincode text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS branches_company_id_idx ON branches(company_id);

CREATE TABLE IF NOT EXISTS locations (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  branch_id text REFERENCES branches(id),
  name text NOT NULL,
  latitude real NOT NULL,
  longitude real NOT NULL,
  radius_meters integer NOT NULL DEFAULT 150,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS locations_company_id_idx ON locations(company_id);

CREATE TABLE IF NOT EXISTS shifts (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  start_time text NOT NULL,
  end_time text NOT NULL,
  grace_period_minutes integer NOT NULL DEFAULT 15,
  weekly_off_days json NOT NULL DEFAULT '[0,6]',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS shifts_company_id_idx ON shifts(company_id);

CREATE TABLE IF NOT EXISTS grades (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  rank integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS grades_company_id_idx ON grades(company_id);

CREATE TABLE IF NOT EXISTS designations (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  grade_id text REFERENCES grades(id),
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS designations_company_id_idx ON designations(company_id);

CREATE TABLE IF NOT EXISTS employee_profiles (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  employee_code text NOT NULL,
  date_of_birth date,
  gender text,
  personal_email text,
  personal_phone text,
  emergency_contact_name text,
  emergency_contact_phone text,
  date_of_joining date NOT NULL,
  probation_end_date date,
  confirmation_date date,
  employment_type employment_type NOT NULL DEFAULT 'full_time',
  employment_status employment_status NOT NULL DEFAULT 'active',
  resignation_date date,
  last_working_date date,
  reporting_manager_id text REFERENCES users(id),
  department_id text REFERENCES departments(id),
  business_unit_id text REFERENCES business_units(id),
  legal_entity_id text REFERENCES legal_entities(id),
  branch_id text REFERENCES branches(id),
  designation_id text REFERENCES designations(id),
  grade_id text REFERENCES grades(id),
  shift_id text REFERENCES shifts(id),
  pan_number text,
  aadhaar_number text,
  uan text,
  pf_number text,
  esic_number text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS employee_profiles_user_id_idx ON employee_profiles(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS employee_profiles_company_employee_code_idx ON employee_profiles(company_id, employee_code);
CREATE INDEX IF NOT EXISTS employee_profiles_company_id_idx ON employee_profiles(company_id);
CREATE INDEX IF NOT EXISTS employee_profiles_reporting_manager_id_idx ON employee_profiles(reporting_manager_id);
