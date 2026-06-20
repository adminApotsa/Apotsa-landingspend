-- HRMS document storage: a private bucket for KYC/contract/policy files.
-- Mirrors supabase/security-setup.sql's receipts bucket pattern. Idempotent —
-- safe to re-run. Apply via DATABASE_URL (the connected Supabase MCP is on a
-- different account, never used for this project's migrations).

-- 1. Private bucket — documents may contain employee PII (KYC, contracts).
INSERT INTO storage.buckets (id, name, public)
VALUES ('hrms-documents', 'hrms-documents', false)
ON CONFLICT (id) DO UPDATE SET public = false;

-- 2. Storage RLS — authenticated users may only write objects under their own
--    folder: hrms-documents/<auth.uid()>/... (the uploader's own session,
--    whether uploading their own document or one for a colleague on HR's
--    behalf). Server-side reads/signing use the service role and bypass RLS;
--    the real access control for *who* can read a document is enforced in
--    the app layer (packages/db's `documents` table: companyId/userId checked
--    in app/actions/documents.ts), the same two-layer pattern receipts uses.
DROP POLICY IF EXISTS "hrms_documents_insert_own" ON storage.objects;
CREATE POLICY "hrms_documents_insert_own" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'hrms-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "hrms_documents_select_own" ON storage.objects;
CREATE POLICY "hrms_documents_select_own" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'hrms-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "hrms_documents_delete_own" ON storage.objects;
CREATE POLICY "hrms_documents_delete_own" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'hrms-documents' AND (storage.foldername(name))[1] = auth.uid()::text
  );
