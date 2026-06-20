import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireUser: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'employee' })),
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
    },
  }
})

import { confirmProbation, submitReview, acknowledgeReview } from '@/app/actions/hr-ops'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS HR Ops — tenant isolation & authorization', () => {
  it('rejects confirming probation for an employee in another company', async () => {
    h.selectQueue = [[]] // companyId filter excludes the row
    await expect(confirmProbation('u1', '2026-01-01')).rejects.toThrow('Employee not found')
  })

  it('rejects submitting a review you are not the assigned reviewer for', async () => {
    h.selectQueue = [[{ id: 'r1', companyId: 'C1', userId: 'u2', reviewerId: 'someoneElse', status: 'draft' }]]
    await expect(submitReview('r1', { rating: 4 })).rejects.toThrow('Only the assigned reviewer')
  })

  it('rejects acknowledging a review that is not yours', async () => {
    h.selectQueue = [[{ id: 'r1', companyId: 'C1', userId: 'someoneElse', status: 'submitted' }]]
    await expect(acknowledgeReview('r1')).rejects.toThrow('Review not found')
  })
})
