import { describe, it, expect, vi } from 'vitest'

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
  return { ...actual, db: { select: () => ({ from: () => ({ where: () => ({ limit: () => Promise.resolve([]) }) }) }), insert: () => ({ values: () => Promise.resolve() }) } }
})
vi.mock('@/lib/module-config', () => ({ getModuleConfig: vi.fn(async () => ({ helpdeskEnabled: false, recruitmentEnabled: false })) }))

import { createTicket } from '@/app/actions/helpdesk'
import { createJobPosting, addCandidate } from '@/app/actions/recruitment'

describe('HRMS module config — disabled modules reject new writes', () => {
  it('rejects creating a helpdesk ticket when the module is disabled', async () => {
    await expect(createTicket({ category: 'general', subject: 'x', description: 'y' })).rejects.toThrow('Helpdesk is disabled')
  })

  it('rejects creating a job posting when recruitment is disabled', async () => {
    await expect(createJobPosting('Engineer', undefined, undefined)).rejects.toThrow('Recruitment is disabled')
  })

  it('rejects adding a candidate when recruitment is disabled', async () => {
    await expect(addCandidate({ jobPostingId: 'p1', name: 'Jane', email: 'jane@example.com' })).rejects.toThrow('Recruitment is disabled')
  })
})
