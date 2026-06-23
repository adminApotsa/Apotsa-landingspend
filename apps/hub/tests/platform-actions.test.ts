import { describe, it, expect, vi, beforeEach } from 'vitest'

const h = vi.hoisted(() => ({
  staffRows: [] as { id: string; email: string }[],
  insertCalls: [] as Record<string, unknown>[],
  deleteCalls: [] as string[],
  updateCalls: [] as Record<string, unknown>[],
}))

vi.mock('@apotsa/auth', () => ({
  requirePlatformStaff: vi.fn(async () => ({ id: 'sb-staff', email: 'staff@apotsa.com' })),
}))
vi.mock('@apotsa/db', () => {
  const fakeTable = (name: string) => ({ __name: name })
  return {
    db: {
      select: () => ({ from: () => Promise.resolve(h.staffRows) }),
      insert: () => ({ values: (v: Record<string, unknown>) => { h.insertCalls.push(v); return Promise.resolve() } }),
      delete: (t: { __name: string }) => { h.deleteCalls.push(t.__name); return { where: () => Promise.resolve() } },
      update: () => ({ set: (v: Record<string, unknown>) => { h.updateCalls.push(v); return { where: () => Promise.resolve() } } }),
    },
    platformStaff: fakeTable('platformStaff'),
    platformSettings: fakeTable('platformSettings'),
    platformAuditLog: fakeTable('platformAuditLog'),
    products: fakeTable('products'),
  }
})
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

import { addPlatformStaff, removePlatformStaff, toggleProductStatus, savePlatformSettings } from '../app/admin/platform-actions'

beforeEach(() => {
  h.staffRows = []
  h.insertCalls = []
  h.deleteCalls = []
  h.updateCalls = []
})

describe('addPlatformStaff', () => {
  it('rejects a blank email', async () => {
    const fd = new FormData()
    fd.set('email', '')
    const result = await addPlatformStaff({ ok: false }, fd)
    expect(result.ok).toBe(false)
  })

  it('inserts a new staff row and an audit entry', async () => {
    const fd = new FormData()
    fd.set('email', 'newstaff@apotsa.com')
    fd.set('name', 'New Staff')
    const result = await addPlatformStaff({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.insertCalls.some((v) => v.email === 'newstaff@apotsa.com')).toBe(true)
  })
})

describe('removePlatformStaff', () => {
  it('deletes the platformStaff row', async () => {
    const fd = new FormData()
    fd.set('staffId', 's1')
    const result = await removePlatformStaff({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.deleteCalls).toContain('platformStaff')
  })
})

describe('toggleProductStatus', () => {
  it('updates the product status', async () => {
    const fd = new FormData()
    fd.set('slug', 'spend')
    fd.set('next', 'coming_soon')
    const result = await toggleProductStatus({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toMatchObject({ status: 'coming_soon' })
  })
})

describe('savePlatformSettings', () => {
  it('rejects a country not on the allow-list', async () => {
    const fd = new FormData()
    fd.set('defaultCountry', 'Nowhereland')
    fd.set('defaultTimezone', 'Asia/Kolkata')
    fd.set('defaultCurrency', 'INR')
    const result = await savePlatformSettings({ ok: false }, fd)
    expect(result.ok).toBe(false)
  })

  it('saves valid defaults', async () => {
    const fd = new FormData()
    fd.set('defaultCountry', 'Singapore')
    fd.set('defaultTimezone', 'Asia/Singapore')
    fd.set('defaultCurrency', 'SGD')
    const result = await savePlatformSettings({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.updateCalls[0]).toMatchObject({ defaultCountry: 'Singapore' })
  })
})
