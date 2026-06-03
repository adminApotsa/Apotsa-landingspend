import { describe, it, expect } from 'vitest'
import { safeRedirectPath } from '@/lib/safe-redirect'

describe('safeRedirectPath (open-redirect guard)', () => {
  it('allows a local path', () => {
    expect(safeRedirectPath('/expenses')).toBe('/expenses')
  })

  it('falls back for null/empty', () => {
    expect(safeRedirectPath(null)).toBe('/dashboard')
    expect(safeRedirectPath('')).toBe('/dashboard')
  })

  it('rejects absolute URLs', () => {
    expect(safeRedirectPath('https://evil.com')).toBe('/dashboard')
  })

  it('rejects protocol-relative //evil.com', () => {
    expect(safeRedirectPath('//evil.com')).toBe('/dashboard')
  })

  it('rejects the backslash trick /\\evil.com', () => {
    expect(safeRedirectPath('/\\evil.com')).toBe('/dashboard')
  })

  it('honours a custom fallback', () => {
    expect(safeRedirectPath('bad', '/home')).toBe('/home')
  })
})
