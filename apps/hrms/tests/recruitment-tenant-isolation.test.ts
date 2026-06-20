import { describe, it, expect, beforeEach, vi } from 'vitest'

const h = vi.hoisted(() => ({ selectQueue: [] as unknown[][] }))

vi.mock('@apotsa/auth', () => ({
  requireUser: vi.fn(async () => ({ id: 'actor1', companyId: 'C1', role: 'employee', name: 'Actor' })),
  requireRole: vi.fn(async () => ({ id: 'hr1', companyId: 'C1', role: 'hr_admin' })),
  getAuthUser: vi.fn(),
}))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn(async () => {}) }))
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

import { closeJobPosting, reopenJobPosting, addCandidate, updateCandidateStage } from '@/app/actions/recruitment'

beforeEach(() => {
  h.selectQueue = []
})

describe('HRMS recruitment — tenant isolation', () => {
  it('rejects closing a job posting from another company', async () => {
    h.selectQueue = [[]]
    await expect(closeJobPosting('p1')).rejects.toThrow('Job posting not found')
  })

  it('rejects reopening a job posting from another company', async () => {
    h.selectQueue = [[]]
    await expect(reopenJobPosting('p1')).rejects.toThrow('Job posting not found')
  })

  it('rejects adding a candidate to a job posting from another company', async () => {
    h.selectQueue = [[]]
    await expect(addCandidate({ jobPostingId: 'p1', name: 'Jane', email: 'jane@example.com' })).rejects.toThrow('Job posting not found')
  })

  it('rejects updating the stage of a candidate from another company', async () => {
    h.selectQueue = [[]]
    await expect(updateCandidateStage('c1', 'screening')).rejects.toThrow('Candidate not found')
  })
})
