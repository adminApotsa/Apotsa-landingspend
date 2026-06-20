import { describe, it, expect, beforeEach, vi } from 'vitest'

// Shared, test-controlled fixtures for the mocked DB.
const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireRole: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'admin' })),
  requireUser: vi.fn(),
  getAuthUser: vi.fn(),
}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn(async () => {}) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))

vi.mock('@apotsa/db', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@apotsa/db')>()
  return {
    ...actual,
    db: {
      // select().from().where().limit() — resolves the next queued result set.
      select: () => {
        const b: Record<string, unknown> = {
          from: () => b,
          where: () => b,
          limit: () => Promise.resolve(h.selectQueue.shift() ?? []),
        }
        return b
      },
      // update().set().where() — resolves immediately, no rows needed by the action.
      update: () => {
        const b: Record<string, unknown> = {
          set: () => b,
          where: () => Promise.resolve(),
        }
        return b
      },
    },
  }
})

import { updateEmployee, offboardEmployee } from '@/app/actions/people'

const profileSameCompany = { id: 'profile1', companyId: 'C1', userId: 'u1' }

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS employee actions — tenant isolation', () => {
  it('rejects updating an employee whose profile belongs to another company', async () => {
    // The real query filters on (userId, companyId=actor.companyId), so a
    // cross-tenant row never matches — simulated here as an empty result.
    h.selectQueue = [[]]
    await expect(updateEmployee({ userId: 'u1', personalEmail: 'x@y.com' })).rejects.toThrow('Employee not found')
  })

  it('updates an employee profile scoped to the actor company', async () => {
    h.selectQueue = [[profileSameCompany]]
    await expect(updateEmployee({ userId: 'u1', personalEmail: 'x@y.com' })).resolves.toBeUndefined()
  })

  it('rejects offboarding an employee from another company', async () => {
    h.selectQueue = [[]]
    await expect(offboardEmployee('u1', '2026-01-01')).rejects.toThrow('Employee not found')
  })

  it('rejects offboarding yourself', async () => {
    h.selectQueue = [[{ id: 'profile1', companyId: 'C1', userId: 'actor1' }]]
    await expect(offboardEmployee('actor1', '2026-01-01')).rejects.toThrow('Cannot offboard yourself')
  })
})
