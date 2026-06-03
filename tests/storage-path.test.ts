import { describe, it, expect } from 'vitest'
import { assertOwnReceiptPath } from '@/lib/supabase/storage'

describe('assertOwnReceiptPath (OCR SSRF/IDOR guard)', () => {
  const uid = 'user-abc'

  it('accepts a path under the user folder', () => {
    expect(() => assertOwnReceiptPath(`${uid}/receipt-1.jpg`, uid)).not.toThrow()
  })

  it("rejects another user's folder", () => {
    expect(() => assertOwnReceiptPath('other-user/receipt.jpg', uid)).toThrow()
  })

  it('rejects path traversal', () => {
    expect(() => assertOwnReceiptPath(`${uid}/../other/x.jpg`, uid)).toThrow()
  })

  it('rejects an absolute / leading-slash path', () => {
    expect(() => assertOwnReceiptPath(`/${uid}/x.jpg`, uid)).toThrow()
  })

  it('rejects a bare folder with no file', () => {
    expect(() => assertOwnReceiptPath(`${uid}/`, uid)).toThrow()
  })

  it('rejects a non-string value', () => {
    expect(() => assertOwnReceiptPath(123 as unknown as string, uid)).toThrow()
  })
})
