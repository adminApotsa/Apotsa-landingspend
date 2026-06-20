-- HRMS payroll: salary structures (CTC breakup), payroll runs, payslips.
-- Applied directly via DATABASE_URL. Idempotent. Drizzle definitions live in
-- packages/db/hr-schema.ts.

DO $$ BEGIN
  CREATE TYPE payroll_run_status AS ENUM ('draft', 'approved', 'paid');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE disbursement_status AS ENUM ('pending', 'processing', 'paid', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS salary_structures (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  effective_from date NOT NULL,
  annual_ctc_paise bigint NOT NULL,
  basic_paise bigint NOT NULL,
  hra_paise bigint NOT NULL DEFAULT 0,
  special_allowance_paise bigint NOT NULL DEFAULT 0,
  other_components json NOT NULL DEFAULT '[]',
  pf_applicable boolean NOT NULL DEFAULT true,
  pf_wage_ceiling boolean NOT NULL DEFAULT true,
  esic_applicable boolean NOT NULL DEFAULT false,
  professional_tax_paise bigint NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS salary_structures_company_id_idx ON salary_structures(company_id);
CREATE INDEX IF NOT EXISTS salary_structures_user_id_idx ON salary_structures(user_id);
CREATE INDEX IF NOT EXISTS salary_structures_user_active_idx ON salary_structures(user_id, is_active);

CREATE TABLE IF NOT EXISTS payroll_runs (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  period_month integer NOT NULL,
  period_year integer NOT NULL,
  status payroll_run_status NOT NULL DEFAULT 'draft',
  total_gross_paise bigint NOT NULL DEFAULT 0,
  total_deductions_paise bigint NOT NULL DEFAULT 0,
  total_net_paise bigint NOT NULL DEFAULT 0,
  approved_by_id text REFERENCES users(id),
  approved_at timestamptz,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS payroll_runs_company_period_idx ON payroll_runs(company_id, period_year, period_month);
CREATE INDEX IF NOT EXISTS payroll_runs_company_id_idx ON payroll_runs(company_id);

CREATE TABLE IF NOT EXISTS payslips (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  payroll_run_id text NOT NULL REFERENCES payroll_runs(id),
  user_id text NOT NULL REFERENCES users(id),
  period_month integer NOT NULL,
  period_year integer NOT NULL,
  gross_paise bigint NOT NULL,
  basic_paise bigint NOT NULL,
  hra_paise bigint NOT NULL,
  special_allowance_paise bigint NOT NULL,
  other_components_paise bigint NOT NULL DEFAULT 0,
  employer_pf_paise bigint NOT NULL DEFAULT 0,
  employee_pf_paise bigint NOT NULL DEFAULT 0,
  employer_esic_paise bigint NOT NULL DEFAULT 0,
  employee_esic_paise bigint NOT NULL DEFAULT 0,
  professional_tax_paise bigint NOT NULL DEFAULT 0,
  tds_estimated_paise bigint NOT NULL DEFAULT 0,
  total_deductions_paise bigint NOT NULL,
  net_pay_paise bigint NOT NULL,
  disbursement_status disbursement_status NOT NULL DEFAULT 'pending',
  cashfree_transfer_id text,
  disbursement_failure_reason text,
  disbursed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS payslips_run_user_idx ON payslips(payroll_run_id, user_id);
CREATE INDEX IF NOT EXISTS payslips_company_id_idx ON payslips(company_id);
CREATE INDEX IF NOT EXISTS payslips_user_id_idx ON payslips(user_id);
