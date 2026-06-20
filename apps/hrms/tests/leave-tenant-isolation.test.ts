import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireRole: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'admin' })),
  requireUser: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'employee', name: 'Actor' })),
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

import { reviewLeave, applyLeave, allocateLeaveBalance } from '@/app/actions/leave'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS leave — tenant isolation & balance enforcement', () => {
  it('rejects reviewing a leave request from another company', async () => {
    h.selectQueue = [[]]
    await expect(reviewLeave('req1', 'approved')).rejects.toThrow('Request not found')
  })

  it('rejects reviewing an already-reviewed request', async () => {
    h.selectQueue = [[{ id: 'req1', companyId: 'C1', userId: 'u1', startDate: '2026-01-01', endDate: '2026-01-02', totalDays: 2, leaveTypeId: 'lt1', status: 'approved' }]]
    await expect(reviewLeave('req1', 'approved')).rejects.toThrow('Already reviewed')
  })

  it('rejects applying for leave with no balance allocated', async () => {
    h.selectQueue = [[]]
    await expect(
      applyLeave({ leaveTypeId: 'lt1', startDate: '2026-01-01', endDate: '2026-01-02' })
    ).rejects.toThrow('No leave balance allocated')
  })

  it('rejects applying for more days than available', async () => {
    h.selectQueue = [[{ id: 'bal1', allocatedDays: 1, carriedForwardDays: 0, usedDays: 0 }]]
    await expect(
      applyLeave({ leaveTypeId: 'lt1', startDate: '2026-01-01', endDate: '2026-01-02' })
    ).rejects.toThrow('Insufficient balance')
  })

  it('rejects allocating a leave balance to an employee from another company', async () => {
    h.selectQueue = [[]] // target user lookup, scoped to actor.companyId, finds nothing
    await expect(
      allocateLeaveBalance({ userId: 'u-other-company', leaveTypeId: 'lt1', year: 2026, allocatedDays: 12 })
    ).rejects.toThrow('Employee not found')
  })
})
