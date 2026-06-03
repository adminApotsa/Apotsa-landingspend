import { createAdminClient } from './admin'

export const RECEIPTS_BUCKET = 'receipts'

/**
 * A receipt storage key MUST look like `<supabaseUid>/<file>`.
 * Guards against path traversal and cross-user access (the OCR SSRF/IDOR fix).
 * Throws if the path is not owned by the given user.
 */
export function assertOwnReceiptPath(path: unknown, supabaseUid: string): asserts path is string {
  const prefix = `${supabaseUid}/`
  if (
    typeof path !== 'string' ||
    path.length <= prefix.length ||
    path.startsWith('/') ||
    path.includes('..') ||
    !path.startsWith(prefix)
  ) {
    throw new Error('Invalid receipt path')
  }
}

/** Download a receipt server-side (service role). */
export async function downloadReceipt(
  path: string
): Promise<{ bytes: ArrayBuffer; contentType: string }> {
  const admin = createAdminClient()
  const { data, error } = await admin.storage.from(RECEIPTS_BUCKET).download(path)
  if (error || !data) throw new Error(error?.message ?? 'Receipt not found')
  return { bytes: await data.arrayBuffer(), contentType: data.type || 'application/octet-stream' }
}

/**
 * Short-lived signed URL for displaying a private receipt.
 * Legacy values stored as full URLs are returned as-is.
 */
export async function getSignedReceiptUrl(
  path: string | null,
  expiresInSec = 300
): Promise<string | null> {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  const admin = createAdminClient()
  const { data, error } = await admin.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrl(path, expiresInSec)
  if (error || !data) return null
  return data.signedUrl
}

/** Batch variant — signs many receipt paths in one round-trip. */
export async function getSignedReceiptUrls(
  paths: Array<string | null>,
  expiresInSec = 300
): Promise<Map<string, string>> {
  const result = new Map<string, string>()
  const toSign: string[] = []
  for (const p of paths) {
    if (!p) continue
    if (p.startsWith('http://') || p.startsWith('https://')) result.set(p, p)
    else toSign.push(p)
  }
  if (toSign.length === 0) return result
  const admin = createAdminClient()
  const { data } = await admin.storage
    .from(RECEIPTS_BUCKET)
    .createSignedUrls(toSign, expiresInSec)
  if (data) {
    for (const item of data) {
      if (item.signedUrl && item.path) result.set(item.path, item.signedUrl)
    }
  }
  return result
}
