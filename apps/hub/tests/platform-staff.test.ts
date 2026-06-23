import { describe, it, expect, vi, beforeEach } from 'vitest'

const h = vi.hoisted(() => ({ staffRows: [] as { email: string }[] }))

vi.mock('@apotsa/auth/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: vi.fn(async () => ({ data: { user: { id: 'sb-1', email: 'dbstaff@apotsa.com' } } })) },
  })),
}))
vi.mock('@apotsa/db', () => ({
  db: { select: () => ({ from: () => Promise.resolve(h.staffRows) }) },
  platformStaff: { email: 'platform_staff.email' },
}))
vi.mock('next/navigation', () => ({ redirect: vi.fn((url: string) => { throw new Error(`REDIRECT:${url}`) }) }))

import { requirePlatformStaff } from '@apotsa/auth'

beforeEach(() => {
  h.staffRows = []
  process.env.PLATFORM_STAFF_EMAILS = 'admin@apotsa.com'
})

describe('requirePlatformStaff with DB-backed staff', () => {
  it('redirects when the email is in neither the env var nor the DB table', async () => {
    h.staffRows = []
    await expect(requirePlatformStaff()).rejects.toThrow('REDIRECT:/sign-in')
  })

  it('allows access when the email is only in the platform_staff DB table', async () => {
    h.staffRows = [{ email: 'dbstaff@apotsa.com' }]
    const user = await requirePlatformStaff()
    expect(user.email).toBe('dbstaff@apotsa.com')
  })
})
