-- Security hardening for the APOTSA project (rtgwajigbaagwzkrajpe).
--
-- Run this ONCE against the correct Supabase project, either:
--   • Supabase Dashboard → SQL Editor → paste & Run, or
--   • psql "$DATABASE_URL" -f supabase/security-setup.sql
--
-- (The `invites.revoked_at` column can alternatively be applied with `pnpm db:push`,
--  but the storage changes below must be run as SQL.)

-- 1. invites.revoked_at — used to revoke/cancel invites without overloading accepted_at.
ALTER TABLE public.invites ADD COLUMN IF NOT EXISTS revoked_at timestamptz;

-- 2. Make the receipts bucket PRIVATE (receipts contain financial PII).
INSERT INTO storage.buckets (id, name, public)
VALUES ('receipts', 'receipts', false)
ON CONFLICT (id) DO UPDATE SET public = false;

-- 3. Storage RLS — authenticated users may only touch objects under their own
--    folder: receipts/<auth.uid()>/...  (uploads use the user's session;
--    server-side reads/signing use the service role, which bypasses RLS.)
DROP POLICY IF EXISTS "receipts_insert_own" ON storage.objects;
CREATE POLICY "receipts_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "receipts_select_own" ON storage.objects;
CREATE POLICY "receipts_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "receipts_update_own" ON storage.objects;
CREATE POLICY "receipts_update_own" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "receipts_delete_own" ON storage.objects;
CREATE POLICY "receipts_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'receipts' AND (storage.foldername(name))[1] = auth.uid()::text
  );
