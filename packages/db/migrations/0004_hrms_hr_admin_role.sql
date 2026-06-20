-- Add the hr_admin role, used by HRMS's role-gated nav/actions (Org Structure,
-- Payroll, HR Ops). Applied directly via DATABASE_URL. Idempotent.

ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'hr_admin';
