import { describe, it, expect, beforeEach, vi } from 'vitest'

// Shared, test-controlled fixtures for the mocked DB.
const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][], claimResult: [] as unknown[] }))

vi.mock('@/lib/auth', () => ({
  requireRole: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'admin' })),
  requireUser: vi.fn(),
  getAuthUser: vi.fn(),
}))
vi.mock('@/lib/cashfree', () => ({
  getOrCreateBeneficiary: vi.fn(async () => 'bene1'),
  createTransfer: vi.fn(async () => ({ transferId: 't1', status: 'processing' })),
}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn(async () => {}) }))
vi.mock('@/lib/notifications', () => ({ notify: vi.fn(async () => {}) }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/db', () => ({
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
    // update().set().where().returning() — returns the claim result.
    update: () => {
      const b: Record<string, unknown> = {
        set: () => b,
        where: () => b,
        returning: () => Promise.resolve(h.claimResult),
      }
      return b
    },
  },
}))

import { processPayout } from '@/app/actions/reimbursements'

const reimbursement = { id: 'r1', expenseId: 'e1', userId: 'u1', amountPaise: 1000, status: 'queued' }
const employee = { id: 'u1', name: 'Emp', email: 'e@e.com', upiId: 'x@y', cashfreeBeneId: null }

beforeEach(() => {
  h.selectQueue = []
  h.claimResult = []
})

describe('processPayout authorization & concurrency', () => {
  it("rejects a reimbursement that belongs to another company", async () => {
    h.selectQueue = [[reimbursement], [{ id: 'e1', companyId: 'C2', vendor: 'X' }]]
    await expect(processPayout('r1')).rejects.toThrow('Reimbursement not found')
  })

  it('rejects when the expense is missing', async () => {
    h.selectQueue = [[reimbursement], []]
    await expect(processPayout('r1')).rejects.toThrow('Reimbursement not found')
  })

  it('rejects double-processing when the atomic claim updates nothing', async () => {
    h.selectQueue = [[reimbursement], [{ id: 'e1', companyId: 'C1', vendor: 'X' }], [employee]]
    h.claimResult = []
    await expect(processPayout('r1')).rejects.toThrow('Already processed')
  })

  it('processes a same-company queued payout', async () => {
    h.selectQueue = [[reimbursement], [{ id: 'e1', companyId: 'C1', vendor: 'X' }], [employee]]
    h.claimResult = [{ id: 'r1' }]
    await expect(processPayout('r1')).resolves.toBeUndefined()
  })
})
