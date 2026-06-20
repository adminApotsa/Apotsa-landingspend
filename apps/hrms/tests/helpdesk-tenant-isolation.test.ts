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
    },
  }
})

import { addComment, updateTicketStatus } from '@/app/actions/helpdesk'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS helpdesk — tenant isolation & authorization', () => {
  it('rejects commenting on a ticket from another company', async () => {
    h.selectQueue = [[{ id: 't1', companyId: 'C2', userId: 'someoneElse', assignedToId: null }]]
    await expect(addComment('t1', 'hello')).rejects.toThrow('Ticket not found')
  })

  it('rejects a bystander commenting on a ticket they neither raised nor are assigned to', async () => {
    h.selectQueue = [[{ id: 't1', companyId: 'C1', userId: 'someoneElse', assignedToId: 'someoneElseToo' }]]
    await expect(addComment('t1', 'hello')).rejects.toThrow('Not authorized')
  })

  it('rejects updating ticket status if neither assignee nor HR', async () => {
    h.selectQueue = [[{ id: 't1', companyId: 'C1', userId: 'actor1', assignedToId: 'someoneElse' }]]
    await expect(updateTicketStatus('t1', 'resolved')).rejects.toThrow('Not authorized')
  })
})
