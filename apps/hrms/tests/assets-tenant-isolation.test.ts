import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireUser: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'employee', name: 'Actor' })),
  requireRole: vi.fn(async () => ({ id: 'hr1', companyId: 'C1', role: 'hr_admin' })),
  getAuthUser: vi.fn(),
}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn(async () => {}) }))
vi.mock('@/lib/notifications', () => ({ notify: vi.fn(async () => {}) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

vi.mock('@apotsa/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apotsa/db')>()
  return {
    ...actual,
    db: {
      select: () => {
        const b: Record<string, unknown> = {
          from: () => b,
          where: () => b,
          limit: () => Promise.resolve(h.selectQueue.shift() ?? []),
        }
        return b
      },
      update: () => ({ set: () => ({ where: () => Promise.resolve() }) }),
      insert: () => ({ values: () => Promise.resolve() }),
      delete: () => ({ where: () => Promise.resolve() }),
    },
  }
})

import { deleteAsset, assignAsset, returnAsset } from '@/app/actions/assets'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS assets — tenant isolation & state checks', () => {
  it('rejects deleting an asset from another company', async () => {
    h.selectQueue = [[]]
    await expect(deleteAsset('a1')).rejects.toThrow('Asset not found')
  })

  it('rejects deleting an asset that is currently assigned', async () => {
    h.selectQueue = [[{ id: 'a1', companyId: 'C1', status: 'assigned' }]]
    await expect(deleteAsset('a1')).rejects.toThrow('Return the asset before removing it')
  })

  it('rejects assigning an asset from another company', async () => {
    h.selectQueue = [[]]
    await expect(assignAsset('a1', 'u1')).rejects.toThrow('Asset not found')
  })

  it('rejects assigning an asset that is not available', async () => {
    h.selectQueue = [[{ id: 'a1', companyId: 'C1', status: 'assigned', name: 'Laptop' }]]
    await expect(assignAsset('a1', 'u1')).rejects.toThrow('Asset is not available')
  })

  it('rejects returning an assignment from another company / already returned', async () => {
    h.selectQueue = [[]]
    await expect(returnAsset('assign1')).rejects.toThrow('Active assignment not found')
  })
})
