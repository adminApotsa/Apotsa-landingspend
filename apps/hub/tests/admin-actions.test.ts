import { describe, it, expect, vi, beforeEach } from 'vitest'

const h = vi.hoisted(() => ({
  selectQueue: [] as unknown[][],
  updateCalls: [] as Record<string, unknown>[],
  insertCalls: [] as unknown[],
  deleteCalls: [] as string[],
}))

vi.mock('@apotsa/auth', () => ({
  requirePlatformStaff: vi.fn(async () => ({ id: 'sb-staff', email: 'staff@apotsa.com' })),
}))
vi.mock('@apotsa/auth/admin', () => ({
  createAdminClient: vi.fn(() => ({
    auth: {
      admin: {
        createUser: vi.fn(async () => ({ data: { user: { id: 'sb-new-user' } }, error: null })),
        updateUserById: vi.fn(),
        deleteUser: vi.fn(async () => ({ error: null })),
      },
    },
  })),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`)
  }),
}))
vi.mock('@apotsa/db', () => {
  const fakeTable = (name: string) => ({ __name: name, companyId: `${name}.company_id`, id: `${name}.id` })
  return {
    db: {
      select: (cols?: unknown) => ({
        from: (table: { __name?: string }) => ({
          leftJoin: () => ({ where: () => ({ limit: () => Promise.resolve(h.selectQueue.shift() ?? []) }) }),
          where: () => ({ limit: () => Promise.resolve(h.selectQueue.shift() ?? []) }),
        }),
      }),
      update: () => ({
        set: (vals: Record<string, unknown>) => {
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
      delete: (table: { __name: string }) => {
        h.deleteCalls.push(table.__name)
        return { where: () => Promise.resolve() }
      },
      transaction: async (fn: (tx: unknown) => Promise<unknown>) => {
        const tx = {
          select: () => ({ from: (table: { __name?: string }) => ({ where: () => Promise.resolve(h.selectQueue.shift() ?? []) }) }),
          delete: (table: { __name: string }) => {
            h.deleteCalls.push(table.__name)
            return { where: () => Promise.resolve() }
          },
        }
        return fn(tx)
      },
    },
    companies: fakeTable('companies'),
    users: fakeTable('users'),
    subscriptions: fakeTable('subscriptions'),
    auditLogs: fakeTable('auditLogs'),
    notifications: { ...fakeTable('notifications'), userId: 'notifications.user_id' },
    approvals: { ...fakeTable('approvals'), expenseId: 'approvals.expense_id' },
    reimbursements: { ...fakeTable('reimbursements'), expenseId: 'reimbursements.expense_id' },
    helpdeskComments: { ...fakeTable('helpdeskComments'), ticketId: 'helpdeskComments.ticket_id' },
    helpdeskTickets: fakeTable('helpdeskTickets'),
    employeeProfiles: fakeTable('employeeProfiles'),
    attendanceRegularizations: fakeTable('attendanceRegularizations'),
    attendance: fakeTable('attendance'),
    locations: fakeTable('locations'),
    branches: fakeTable('branches'),
    designations: fakeTable('designations'),
    legalEntities: fakeTable('legalEntities'),
    grades: fakeTable('grades'),
    businessUnits: fakeTable('businessUnits'),
    shifts: fakeTable('shifts'),
    leaveBalances: fakeTable('leaveBalances'),
    leaveRequests: fakeTable('leaveRequests'),
    leaveTypes: fakeTable('leaveTypes'),
    candidates: fakeTable('candidates'),
    jobPostings: fakeTable('jobPostings'),
    assetAssignments: fakeTable('assetAssignments'),
    assets: fakeTable('assets'),
    payslips: fakeTable('payslips'),
    payrollRuns: fakeTable('payrollRuns'),
    performanceReviews: fakeTable('performanceReviews'),
    performanceReviewCycles: fakeTable('performanceReviewCycles'),
    salaryStructures: fakeTable('salaryStructures'),
    documents: fakeTable('documents'),
    gstReconciliations: fakeTable('gstReconciliations'),
    gstr2bUploads: fakeTable('gstr2bUploads'),
    expenses: fakeTable('expenses'),
    invites: fakeTable('invites'),
    cardWaitlist: fakeTable('cardWaitlist'),
    holidays: fakeTable('holidays'),
    hrModuleConfig: fakeTable('hrModuleConfig'),
    policies: fakeTable('policies'),
    departments: fakeTable('departments'),
    platformDeletionLog: fakeTable('platformDeletionLog'),
  }
})

import {
  createCustomer,
  updateCompany,
  deactivateCompany,
  reactivateCompany,
  deactivateUser,
  reactivateUser,
  permanentlyDeleteCompany,
} from '../app/admin/actions'

beforeEach(() => {
  h.selectQueue = []
  h.updateCalls = []
  h.insertCalls = []
  h.deleteCalls = []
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

describe('createCustomer extra fields', () => {
  it('rejects an industry not on the allow-list', async () => {
    const fd = new FormData()
    fd.set('companyName', 'Acme Pvt Ltd')
    fd.set('adminName', 'Rahul Sharma')
    fd.set('adminEmail', 'rahul@acme.com')
    fd.set('industry', 'not-a-real-industry')
    fd.set('planTier', '50')
    const result = await createCustomer({ ok: false }, fd)
    expect(result.ok).toBe(false)
  })

  it('persists industry, plan tier, and status on success', async () => {
    h.selectQueue = []
    const fd = new FormData()
    fd.set('companyName', 'Acme Pvt Ltd')
    fd.set('adminName', 'Rahul Sharma')
    fd.set('adminEmail', 'rahul@acme.com')
    fd.set('industry', 'technology')
    fd.set('planTier', '100')
    fd.set('status', 'trial')
    const result = await createCustomer({ ok: false }, fd)
    expect(result.ok).toBe(true)
    expect(h.insertCalls.some((v) => (v as Record<string, unknown>).industry === 'technology')).toBe(true)
    expect(h.insertCalls.some((v) => (v as Record<string, unknown>).planEmployeeLimit === 100)).toBe(true)
    expect(h.insertCalls.some((v) => (v as Record<string, unknown>).status === 'trial')).toBe(true)
  })
})

describe('updateCompany extra fields', () => {
  it('rejects an invalid slug format', async () => {
    const fd = new FormData()
    fd.set('companyId', 'c1')
    fd.set('companyName', 'Acme Pvt Ltd')
    fd.set('slug', 'Not A Valid Slug!')
    const result = await updateCompany({ ok: false }, fd)
    expect(result.ok).toBe(false)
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

describe('permanentlyDeleteCompany', () => {
  it('rejects when the company is not found', async () => {
    h.selectQueue = [[]]
    const fd = new FormData()
    fd.set('companyId', 'c404')
    fd.set('confirmName', 'Anything')
    const result = await permanentlyDeleteCompany({ ok: false }, fd)
    expect(result.ok).toBe(false)
  })

  it('rejects when the typed name does not match exactly', async () => {
    h.selectQueue = [[{ id: 'c1', name: 'Acme Pvt Ltd' }]]
    const fd = new FormData()
    fd.set('companyId', 'c1')
    fd.set('confirmName', 'acme pvt ltd')
    const result = await permanentlyDeleteCompany({ ok: false }, fd)
    expect(result.ok).toBe(false)
    expect(h.deleteCalls.length).toBe(0)
  })

  it('deletes every company-scoped table in dependency order when the name matches', async () => {
    h.selectQueue = [
      [{ id: 'c1', name: 'Acme Pvt Ltd' }], // company lookup
      [{ id: 'u1', supabaseUserId: 'sb-u1' }], // users for this company
      [{ id: 'e1' }], // expenses for this company
      [{ id: 't1' }], // helpdesk tickets for this company
    ]
    const fd = new FormData()
    fd.set('companyId', 'c1')
    fd.set('confirmName', 'Acme Pvt Ltd')
    // On success the action redirects (throws) rather than returning normally.
    await expect(permanentlyDeleteCompany({ ok: false }, fd)).rejects.toThrow('NEXT_REDIRECT:/admin')

    const order = h.deleteCalls
    expect(order).toContain('companies')
    expect(order.indexOf('approvals')).toBeLessThan(order.indexOf('expenses'))
    expect(order.indexOf('expenses')).toBeLessThan(order.indexOf('users'))
    expect(order.indexOf('users')).toBeLessThan(order.indexOf('companies'))
    expect(order.indexOf('employeeProfiles')).toBeLessThan(order.indexOf('users'))
    expect(order[order.length - 1]).toBe('companies')
  })
})
