import { describe, it, expect, vi, beforeEach } from 'vitest'

const h = vi.hoisted(() => ({
  selectQueue: [] as unknown[][],
  updateCalls: [] as unknown[],
  insertCalls: [] as unknown[],
}))

vi.mock('@apotsa/auth', () => ({
  requirePlatformStaff: vi.fn(async () => ({ id: 'sb-staff', email: 'staff@apotsa.com' })),
}))
vi.mock('@apotsa/auth/admin', () => ({
  createAdminClient: vi.fn(() => ({
    auth: { admin: { createUser: vi.fn(), updateUserById: vi.fn(), deleteUser: vi.fn(async () => ({ error: null })) } },
  })),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@apotsa/db', () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({
          limit: () => Promise.resolve(h.selectQueue.shift() ?? []),
        }),
      }),
    }),
    update: () => ({
      set: (vals: unknown) => {
        h.updateCalls.push(vals)
        return { where: () => Promise.resolve() }
      },
    }),
    insert: () => ({
      values: (vals: unknown) => {
        h.insertCalls.push(vals)
        return Promise.resolve()
      },
    }),
  },
  companies: { id: 'companies.id' },
  users: { id: 'users.id', companyId: 'users.company_id' },
  subscriptions: {},
  auditLogs: {},
}))

import { updateCompany, deactivateCompany, reactivateCompany, deactivateUser, reactivateUser } from '../app/admin/actions'

beforeEach(() => {
  h.selectQueue = []
  h.updateCalls = []
  h.insertCalls = []
})

describe('updateCompany', () => {
  it('rejects a blank company name', async () => {
    const fd = new FormData()
    fd.set('companyId', 'c1')
    fd.set('companyName', '')
    const result = await updateCompany({ ok: false }, fd)
    expect(result.ok).toBe(false)
  })

  it('updates name/gstin/pan', async () => {
    const fd = new FormData()
    fd.set('companyId', 'c1')
    fd.set('companyName', 'Acme Pvt Ltd')
    fd.set('gstin', '29ABCDE1234F1Z5')
    fd.set('pan', 'ABCDE1234F')
    const result = await updateCompany({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toMatchObject({ name: 'Acme Pvt Ltd', gstin: '29ABCDE1234F1Z5', pan: 'ABCDE1234F' })
  })
})

describe('deactivateCompany / reactivateCompany', () => {
  it('deactivateCompany sets deactivatedAt', async () => {
    const fd = new FormData()
    fd.set('companyId', 'c1')
    const result = await deactivateCompany({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toHaveProperty('deactivatedAt')
    expect(h.updateCalls[0].deactivatedAt).toBeInstanceOf(Date)
  })

  it('reactivateCompany clears deactivatedAt', async () => {
    const fd = new FormData()
    fd.set('companyId', 'c1')
    const result = await reactivateCompany({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toHaveProperty('deactivatedAt', null)
  })
})

describe('deactivateUser / reactivateUser', () => {
  it('deactivateUser returns an error when the user is not found', async () => {
    h.selectQueue = [[]]
    const fd = new FormData()
    fd.set('userId', 'u404')
    const result = await deactivateUser({ ok: false }, fd)
    expect(result.ok).toBe(false)
  })

  it('deactivateUser sets deletedAt', async () => {
    h.selectQueue = [[{ id: 'u1', companyId: 'c1', email: 'a@b.com' }]]
    const fd = new FormData()
    fd.set('userId', 'u1')
    const result = await deactivateUser({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toHaveProperty('deletedAt')
    expect(h.updateCalls[0].deletedAt).toBeInstanceOf(Date)
  })

  it('reactivateUser clears deletedAt', async () => {
    h.selectQueue = [[{ id: 'u1', companyId: 'c1', email: 'a@b.com' }]]
    const fd = new FormData()
    fd.set('userId', 'u1')
    const result = await reactivateUser({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toHaveProperty('deletedAt', null)
  })
})
