import { describe, it, expect, vi, beforeEach } from 'vitest'

const h = vi.hoisted(() => ({ rows: [] as unknown[] }))

vi.mock('@apotsa/auth/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: vi.fn(async () => ({ data: { user: { id: 'sb-1', email: 'a@b.com' } } })) },
  })),
}))
vi.mock('@apotsa/db', () => ({
  db: {
    select: () => ({
      from: () => ({
        leftJoin: () => ({
          where: () => ({
            limit: () => Promise.resolve(h.rows),
          }),
        }),
      }),
    }),
  },
  users: { companyId: 'users.company_id', supabaseUserId: 'users.supabase_user_id' },
  companies: { id: 'companies.id' },
}))

import { getAuthUser } from '@apotsa/auth'

beforeEach(() => {
  h.rows = []
})

describe('getAuthUser', () => {
  it('returns null when the users row has deletedAt set', async () => {
    h.rows = [{ users: { id: 'u1', deletedAt: new Date(), companyId: 'c1' }, companies: { id: 'c1', deactivatedAt: null } }]
    expect(await getAuthUser()).toBeNull()
  })

  it('returns null when the company is deactivated', async () => {
    h.rows = [{ users: { id: 'u1', deletedAt: null, companyId: 'c1' }, companies: { id: 'c1', deactivatedAt: new Date() } }]
    expect(await getAuthUser()).toBeNull()
  })

  it('returns the user when active and company is active', async () => {
    h.rows = [{ users: { id: 'u1', deletedAt: null, companyId: 'c1', name: 'A' }, companies: { id: 'c1', deactivatedAt: null, name: 'Acme' } }]
    const user = await getAuthUser()
    expect(user?.id).toBe('u1')
  })
})
