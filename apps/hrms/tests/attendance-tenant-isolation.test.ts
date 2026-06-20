import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireRole: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'admin' })),
  requireUser: vi.fn(),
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
      update: () => {
        const b: Record<string, unknown> = { set: () => b, where: () => Promise.resolve() }
        return b
      },
      insert: () => {
        const b: Record<string, unknown> = { values: () => Promise.resolve() }
        return b
      },
    },
  }
})

import { reviewRegularization } from '@/app/actions/attendance'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS attendance — tenant isolation', () => {
  it('rejects reviewing a regularization request from another company', async () => {
    // The query filters on companyId = actor.companyId — a cross-tenant row
    // never matches, simulated here as an empty result.
    h.selectQueue = [[]]
    await expect(reviewRegularization('req1', 'approved')).rejects.toThrow('Request not found')
  })

  it('rejects reviewing an already-reviewed request', async () => {
    h.selectQueue = [[{ id: 'req1', companyId: 'C1', userId: 'u1', date: '2026-01-01', status: 'approved' }]]
    await expect(reviewRegularization('req1', 'approved')).rejects.toThrow('Already reviewed')
  })
})
