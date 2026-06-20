import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][], claimResult: [] as unknown[] }))

vi.mock('@apotsa/auth', () => ({
  requireRole: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'admin' })),
  requireUser: vi.fn(),
  getAuthUser: vi.fn(),
}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn(async () => {}) }))
vi.mock('@/lib/notifications', () => ({ notify: vi.fn(async () => {}) }))
vi.mock('@/lib/cashfree', () => ({
  getOrCreateBeneficiary: vi.fn(async () => 'bene1'),
  createTransfer: vi.fn(async () => ({ transferId: 't1', status: 'processing' })),
}))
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
        const b: Record<string, unknown> = {
          set: () => b,
          where: () => b,
          returning: () => Promise.resolve(h.claimResult),
        }
        return b
      },
    },
  }
})

import { disbursePayslip, upsertSalaryStructure } from '@/app/actions/payroll'

const payslip = { id: 'p1', companyId: 'C1', payrollRunId: 'r1', userId: 'u1', netPayPaise: 50_000_00, periodMonth: 1, periodYear: 2026 }
const approvedRun = { id: 'r1', status: 'approved' }
const employee = { id: 'u1', name: 'Emp', email: 'e@e.com', upiId: 'x@y', cashfreeBeneId: null }

beforeEach(() => {
  h.selectQueue = []
  h.claimResult = []
})

describe('disbursePayslip — tenant isolation & concurrency', () => {
  it('rejects a payslip belonging to another company', async () => {
    h.selectQueue = [[{ ...payslip, companyId: 'C2' }]]
    await expect(disbursePayslip('p1')).rejects.toThrow('Payslip not found')
  })

  it('rejects disbursing from a draft (unapproved) run', async () => {
    h.selectQueue = [[payslip], [{ id: 'r1', status: 'draft' }]]
    await expect(disbursePayslip('p1')).rejects.toThrow('must be approved')
  })

  it('rejects double-processing when the atomic claim updates nothing', async () => {
    h.selectQueue = [[payslip], [approvedRun], [employee]]
    h.claimResult = []
    await expect(disbursePayslip('p1')).rejects.toThrow('Already processed')
  })

  it('disburses a same-company approved payslip', async () => {
    h.selectQueue = [[payslip], [approvedRun], [employee]]
    h.claimResult = [{ id: 'p1' }]
    await expect(disbursePayslip('p1')).resolves.toBeUndefined()
  })
})

describe('upsertSalaryStructure — tenant isolation', () => {
  it('rejects setting a salary structure for an employee from another company', async () => {
    h.selectQueue = [[]] // target user lookup, scoped to actor.companyId, finds nothing
    await expect(
      upsertSalaryStructure({
        userId: 'u-other-company',
        effectiveFrom: '2026-01-01',
        annualCtcPaise: 12_00_000_00,
        basicPaise: 50_000_00,
        hraPaise: 20_000_00,
        specialAllowancePaise: 10_000_00,
        professionalTaxPaise: 0,
      })
    ).rejects.toThrow('Employee not found')
  })
})
