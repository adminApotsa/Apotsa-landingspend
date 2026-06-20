import { createAdminClient } from '@apotsa/auth/admin'

export const DOCUMENTS_BUCKET = 'hrms-documents'

/** Short-lived signed URL for a private document. Signing bypasses storage RLS —
 * callers must already have verified the requester is allowed to see this document
 * (companyId/userId checks in app/actions/documents.ts) before calling this. */
export async function getSignedDocumentUrl(path: string, expiresInSec = 300): Promise<string | null> {
  const admin = createAdminClient()
  const { data, error } = await admin.storage.from(DOCUMENTS_BUCKET).createSignedUrl(path, expiresInSec)
  if (error || !data) return null
  return data.signedUrl
}

export async function deleteDocumentFile(path: string): Promise<void> {
  const admin = createAdminClient()
  await admin.storage.from(DOCUMENTS_BUCKET).remove([path])
}
