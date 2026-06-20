-- HRMS HR Operations: documents, performance reviews, helpdesk, assets,
-- and a lightweight recruitment/ATS module. Applied directly via
-- DATABASE_URL. Idempotent. Drizzle definitions live in
-- packages/db/hr-schema.ts.

DO $$ BEGIN
  CREATE TYPE document_category AS ENUM ('kyc', 'contract', 'policy', 'other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE review_cycle_status AS ENUM ('open', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE performance_review_status AS ENUM ('draft', 'submitted', 'acknowledged');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('open', 'in_progress', 'resolved', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE asset_status AS ENUM ('available', 'assigned', 'retired');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE job_posting_status AS ENUM ('open', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE candidate_stage AS ENUM ('sourced', 'screening', 'interview', 'offer', 'hired', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS documents (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text REFERENCES users(id),
  uploaded_by_id text NOT NULL REFERENCES users(id),
  category document_category NOT NULL DEFAULT 'other',
  name text NOT NULL,
  storage_path text NOT NULL,
  mime_type text,
  file_size_bytes integer,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS documents_company_id_idx ON documents(company_id);
CREATE INDEX IF NOT EXISTS documents_user_id_idx ON documents(user_id);

CREATE TABLE IF NOT EXISTS performance_review_cycles (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status review_cycle_status NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS review_cycles_company_id_idx ON performance_review_cycles(company_id);

CREATE TABLE IF NOT EXISTS performance_reviews (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  cycle_id text NOT NULL REFERENCES performance_review_cycles(id),
  user_id text NOT NULL REFERENCES users(id),
  reviewer_id text NOT NULL REFERENCES users(id),
  rating integer,
  strengths text,
  improvements text,
  status performance_review_status NOT NULL DEFAULT 'draft',
  submitted_at timestamptz,
  acknowledged_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS performance_reviews_cycle_user_idx ON performance_reviews(cycle_id, user_id);
CREATE INDEX IF NOT EXISTS performance_reviews_company_id_idx ON performance_reviews(company_id);
CREATE INDEX IF NOT EXISTS performance_reviews_user_id_idx ON performance_reviews(user_id);

CREATE TABLE IF NOT EXISTS helpdesk_tickets (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  user_id text NOT NULL REFERENCES users(id),
  category text NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  status ticket_status NOT NULL DEFAULT 'open',
  assigned_to_id text REFERENCES users(id),
  resolved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS helpdesk_tickets_company_id_idx ON helpdesk_tickets(company_id);
CREATE INDEX IF NOT EXISTS helpdesk_tickets_user_id_idx ON helpdesk_tickets(user_id);
CREATE INDEX IF NOT EXISTS helpdesk_tickets_status_idx ON helpdesk_tickets(company_id, status);

CREATE TABLE IF NOT EXISTS helpdesk_comments (
  id text PRIMARY KEY,
  ticket_id text NOT NULL REFERENCES helpdesk_tickets(id),
  user_id text NOT NULL REFERENCES users(id),
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS helpdesk_comments_ticket_id_idx ON helpdesk_comments(ticket_id);

CREATE TABLE IF NOT EXISTS assets (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  name text NOT NULL,
  category text NOT NULL,
  serial_number text,
  status asset_status NOT NULL DEFAULT 'available',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS assets_company_id_idx ON assets(company_id);

CREATE TABLE IF NOT EXISTS asset_assignments (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  asset_id text NOT NULL REFERENCES assets(id),
  user_id text NOT NULL REFERENCES users(id),
  assigned_at timestamptz NOT NULL DEFAULT now(),
  returned_at timestamptz,
  condition text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS asset_assignments_company_id_idx ON asset_assignments(company_id);
CREATE INDEX IF NOT EXISTS asset_assignments_asset_id_idx ON asset_assignments(asset_id);
CREATE INDEX IF NOT EXISTS asset_assignments_user_id_idx ON asset_assignments(user_id);

CREATE TABLE IF NOT EXISTS job_postings (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  title text NOT NULL,
  department_id text REFERENCES departments(id),
  description text,
  status job_posting_status NOT NULL DEFAULT 'open',
  created_by_id text NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_postings_company_id_idx ON job_postings(company_id);

CREATE TABLE IF NOT EXISTS candidates (
  id text PRIMARY KEY,
  company_id text NOT NULL REFERENCES companies(id),
  job_posting_id text NOT NULL REFERENCES job_postings(id),
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  resume_url text,
  stage candidate_stage NOT NULL DEFAULT 'sourced',
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS candidates_company_id_idx ON candidates(company_id);
CREATE INDEX IF NOT EXISTS candidates_job_posting_id_idx ON candidates(job_posting_id);
